/**
 * Goblin Market — Core Game Engine (js/game.js)
 * Exposes `GoblinMarketGame` with:
 * - requestAnimationFrame loop & delta-time clamping
 * - WASD / Arrow movement + click-to-move / E / Space / click interaction
 * - Circle/rect collision against stalls & plaza props
 * - Depth-sorted (stacked 2.5D) rendering for player, stalls, and NPCs
 * - Trade particle bursts & rising floating text notifications
 * - Levels 1–5 with win/lose states & sequential level unlocking
 */

class GoblinMarketGame {
  constructor(canvas, options = {}) {
    this.canvas = typeof canvas === "string" ? document.getElementById(canvas) : canvas;
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.width = this.canvas ? this.canvas.width : 1280;
    this.height = this.canvas ? this.canvas.height : 720;

    // External subsystem instances (graceful if any script isn't loaded)
    this.audio = options.audio || (window.FantasyAudio ? new window.FantasyAudio() : null);
    this.world = window.MarketWorld ? new window.MarketWorld(this.width, this.height) : null;

    // Optional UI callbacks for HUD/modals/toasts
    this.onStateChange = options.onStateChange || null;
    this.onToast = options.onToast || null;
    this.onLevelEnd = options.onLevelEnd || null;

    // Level progression & lock state (Level 1 unlocked by default)
    this.storageKey = "goblin_market_unlocked_level";
    this.unlockedLevel = this._loadUnlockedLevel();
    this.levels = this._defineLevels();
    this.currentLevel = 1;
    this.levelState = "playing"; // "playing" | "won" | "lost"

    // Timing
    this.timeLeft = 60;
    this.totalTime = 0;
    this._rafId = null;
    this._lastTimestamp = 0;
    this._running = false;

    // Player state
    this.player = {
      x: this.width * 0.5,
      y: this.height * 0.72,
      radius: 18,
      speed: 245,
      facing: 1,
      walkPhase: 0,
      moving: false,
      target: null, // click-to-move destination { x, y, interactTarget }
    };

    // Walkable plaza bounds
    this.bounds = {
      minX: 54,
      maxX: this.width - 54,
      minY: this.height * 0.44,
      maxY: this.height - 38,
    };

    // Input state
    this.keys = new Set();

    // Entities & VFX
    this.stalls = [];
    this.npcs = [];
    this.props = []; // solid collision circles (cauldrons, lampposts)
    this.particles = [];
    this.floatingTexts = [];
    this.inventory = {};
    this.gold = 0;
    this.selectedSlot = 0;

    // Subtle screen shake on trade fail / rumble
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this._bindEvents();
    this.loadLevel(this.currentLevel);
  }

  // ---------------------------------------------------------------------------
  // Level Definitions & Lock Persistence (Levels 1–5)
  // ---------------------------------------------------------------------------

  _loadUnlockedLevel() {
    try {
      const saved = parseInt(localStorage.getItem(this.storageKey) || "1", 10);
      return Number.isFinite(saved) ? Math.max(1, Math.min(5, saved)) : 1;
    } catch {
      return 1;
    }
  }

  _saveUnlockedLevel() {
    try {
      localStorage.setItem(this.storageKey, String(this.unlockedLevel));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  isLevelUnlocked(levelNum) {
    return levelNum >= 1 && levelNum <= this.unlockedLevel;
  }

  selectLevel(levelNum) {
    if (!this.isLevelUnlocked(levelNum)) {
      this._emitToast("Level Locked", `Complete Level ${levelNum - 1} to unlock Level ${levelNum}.`, "danger");
      if (this.audio) this.audio.tradeFailure();
      return false;
    }
    this.loadLevel(levelNum);
    return true;
  }

  _defineLevels() {
    return {
      1: {
        id: 1,
        name: "Twilight Herb Exchange",
        timeLimit: 75,
        goal: { item: "potion", count: 1 },
        startInventory: { herb: 2 },
        stalls: [
          {
            id: "s1_brew",
            name: "Bramble's Brew",
            x: 640,
            y: 410,
            inputItem: "herb",
            inputCount: 2,
            outputItem: "potion",
            outputCount: 1,
            awningColor: "#9f1239",
            keeperColor: "#65a30d",
          },
        ],
        npcs: [
          {
            name: "Pip",
            cloakColor: "#38bdf8",
            hairColor: "#fde68a",
            giftItem: "herb",
            waypoints: [
              { x: 380, y: 500, pause: 2.0 },
              { x: 520, y: 530, pause: 2.5 },
              { x: 760, y: 520, pause: 2.0 },
            ],
            tips: ["Bring 2 Herbs to Bramble's Brew!", "Press E or click a stall to trade."],
          },
        ],
      },
      2: {
        id: 2,
        name: "Spore & Ember Alley",
        timeLimit: 85,
        goal: { item: "ember", count: 1 },
        startInventory: { herb: 2, mushroom: 1 },
        stalls: [
          {
            id: "s2_alch",
            name: "Moss Alchemist",
            x: 410,
            y: 425,
            inputItem: "herb",
            inputCount: 1,
            outputItem: "mushroom",
            outputCount: 1,
            awningColor: "#7e22ce",
            keeperColor: "#4ade80",
          },
          {
            id: "s2_hearth",
            name: "Cinder Goblin",
            x: 860,
            y: 425,
            inputItem: "mushroom",
            inputCount: 2,
            outputItem: "ember",
            outputCount: 1,
            awningColor: "#c2410c",
            keeperColor: "#84cc16",
          },
        ],
        npcs: [
          {
            name: "Lyra",
            cloakColor: "#c084fc",
            hairColor: "#e0f2fe",
            giftItem: "mushroom",
            waypoints: [
              { x: 320, y: 540, pause: 2.2 },
              { x: 640, y: 515, pause: 1.8 },
              { x: 920, y: 540, pause: 2.4 },
            ],
            tips: ["Trade Herbs for Mushrooms first!", "Two Mushrooms forge a Hearth Ember."],
          },
        ],
      },
      3: {
        id: 3,
        name: "Clockwork Bone Bazaar",
        timeLimit: 95,
        goal: { item: "gear", count: 1 },
        startInventory: { herb: 2, potion: 1 },
        stalls: [
          {
            id: "s3_pot",
            name: "Ruby Flasks",
            x: 340,
            y: 430,
            inputItem: "herb",
            inputCount: 1,
            outputItem: "potion",
            outputCount: 1,
            awningColor: "#be123c",
            keeperColor: "#4ade80",
          },
          {
            id: "s3_bone",
            name: "Ossuary Oddities",
            x: 640,
            y: 405,
            inputItem: "potion",
            inputCount: 2,
            outputItem: "skull",
            outputCount: 1,
            awningColor: "#334155",
            keeperColor: "#a3e635",
          },
          {
            id: "s3_cog",
            name: "Brass Tinkers",
            x: 940,
            y: 430,
            inputItem: "skull",
            inputCount: 1,
            outputItem: "gear",
            outputCount: 1,
            awningColor: "#b45309",
            keeperColor: "#65a30d",
          },
        ],
        npcs: [
          {
            name: "Tock",
            cloakColor: "#f59e0b",
            hairColor: "#fef3c7",
            giftItem: "herb",
            waypoints: [
              { x: 460, y: 525, pause: 2.0 },
              { x: 820, y: 525, pause: 2.2 },
            ],
            tips: ["Potions fetch a shiny Bone Skull.", "Trade the Skull for a Clockwork Gear!"],
          },
        ],
      },
      4: {
        id: 4,
        name: "Rune & Void Crossing",
        timeLimit: 105,
        goal: { item: "voidshard", count: 1 },
        startInventory: { ember: 1, gear: 1, mushroom: 1 },
        stalls: [
          {
            id: "s4_ember",
            name: "Ash & Spark",
            x: 340,
            y: 435,
            inputItem: "mushroom",
            inputCount: 1,
            outputItem: "ember",
            outputCount: 1,
            awningColor: "#ea580c",
            keeperColor: "#4ade80",
          },
          {
            id: "s4_rune",
            name: "Rune Scribe",
            x: 640,
            y: 400,
            inputItem: "ember",
            inputCount: 1,
            outputItem: "rune",
            outputCount: 1,
            awningColor: "#0369a1",
            keeperColor: "#84cc16",
          },
          {
            id: "s4_void",
            name: "Veil Broker",
            x: 940,
            y: 435,
            inputItem: "rune",
            inputCount: 2,
            outputItem: "voidshard",
            outputCount: 1,
            awningColor: "#5b21b6",
            keeperColor: "#a3e635",
          },
        ],
        npcs: [
          {
            name: "Vesper",
            cloakColor: "#8b5cf6",
            hairColor: "#e2e8f0",
            giftItem: "gear",
            waypoints: [
              { x: 350, y: 560, pause: 2.0 },
              { x: 640, y: 540, pause: 2.0 },
              { x: 920, y: 560, pause: 2.0 },
            ],
            tips: ["Collect two Elder Runes for the Void Shard.", "Watch the clock as twilight deepens!"],
          },
        ],
      },
      5: {
        id: 5,
        name: "Grand Astral Market",
        timeLimit: 120,
        goal: { item: "amulet", count: 1 },
        startInventory: { herb: 2, rune: 1, voidshard: 1 },
        stalls: [
          {
            id: "s5_herb",
            name: "Moonleaf Cart",
            x: 300,
            y: 435,
            inputItem: "herb",
            inputCount: 2,
            outputItem: "rune",
            outputCount: 1,
            awningColor: "#0f766e",
            keeperColor: "#4ade80",
          },
          {
            id: "s5_key",
            name: "Gatekeeper's Brass",
            x: 640,
            y: 398,
            inputItem: "rune",
            inputCount: 2,
            outputItem: "key",
            outputCount: 1,
            awningColor: "#a16207",
            keeperColor: "#84cc16",
          },
          {
            id: "s5_amulet",
            name: "Astral Vault",
            x: 980,
            y: 435,
            inputItem: "key",
            inputCount: 1,
            outputItem: "amulet",
            outputCount: 1,
            awningColor: "#0d9488",
            keeperColor: "#a3e635",
          },
        ],
        npcs: [
          {
            name: "Elder Mire",
            cloakColor: "#2dd4bf",
            hairColor: "#fef08a",
            giftItem: "voidshard",
            waypoints: [
              { x: 420, y: 565, pause: 2.2 },
              { x: 640, y: 545, pause: 2.0 },
              { x: 860, y: 565, pause: 2.2 },
            ],
            tips: ["Forge the Brass Market Key from two Runes.", "Claim the Astral Amulet to conquer the market!"],
          },
        ],
      },
    };
  }

  loadLevel(levelNum) {
    const def = this.levels[levelNum] || this.levels[1];
    this.currentLevel = def.id;
    this.levelState = "playing";
    this.timeLeft = def.timeLimit;
    this.inventory = { ...def.startInventory };
    this.particles = [];
    this.floatingTexts = [];

    // Spawn player in front of the central rune circle
    this.player.x = this.width * 0.5;
    this.player.y = this.height * 0.78;
    this.player.target = null;

    // Build stalls
    this.stalls = def.stalls.map((s) =>
      window.MerchantStall ? new window.MerchantStall(s) : s
    );

    // Build wandering NPCs
    this.npcs = (def.npcs || []).map((n) =>
      window.LivingNPC ? new window.LivingNPC(n) : n
    );

    // Solid props matching world.js cauldrons & front lampposts
    this.props = [
      { x: this.width * 0.21, y: this.height * 0.64, radius: 34 },
      { x: this.width * 0.79, y: this.height * 0.66, radius: 36 },
      { x: this.width * 0.13, y: this.height * 0.54, radius: 14 },
      { x: this.width * 0.87, y: this.height * 0.54, radius: 14 },
    ];

    this._emitToast(
      `Level ${def.id}: ${def.name}`,
      `Goal: Obtain ${def.goal.count}x ${this._itemName(def.goal.item)}`,
      "gold"
    );
    this._emitState();
  }

  _itemName(id) {
    const item = window.getItem ? window.getItem(id) : null;
    return item ? item.name : id;
  }

  // ---------------------------------------------------------------------------
  // Loop Control
  // ---------------------------------------------------------------------------

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTimestamp = performance.now();
    const tick = (now) => {
      if (!this._running) return;
      const rawDt = (now - this._lastTimestamp) / 1000;
      this._lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, rawDt)); // delta-time clamping
      this.update(dt);
      this.render();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  // ---------------------------------------------------------------------------
  // Input Binding (WASD / Arrows / E / Space / Click)
  // ---------------------------------------------------------------------------

  _bindEvents() {
    this._onKeyDown = (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);

      if (code === "KeyE" || code === "Space") {
        if (this.levelState === "playing") {
          this.tryInteract();
        }
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onCanvasClick = (e) => {
      if (!this.canvas || this.levelState !== "playing") return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;

      // Check if clicking a stall directly
      for (const stall of this.stalls) {
        if (Math.hypot(cx - stall.x, cy - (stall.y - 25)) <= 78) {
          if (stall.isPlayerNear(this.player.x, this.player.y)) {
            this._executeTrade(stall);
          } else {
            this.player.target = { x: stall.x, y: stall.y + 42, interactTarget: stall };
          }
          return;
        }
      }

      // Check if clicking an NPC directly
      for (const npc of this.npcs) {
        if (Math.hypot(cx - npc.x, cy - (npc.y - 20)) <= 42) {
          if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) <= 84) {
            this._interactNPC(npc);
          } else {
            this.player.target = { x: npc.x, y: npc.y + 12, interactTarget: npc };
          }
          return;
        }
      }

      // Otherwise click-to-move on plaza floor
      this.player.target = {
        x: Math.max(this.bounds.minX, Math.min(this.bounds.maxX, cx)),
        y: Math.max(this.bounds.minY, Math.min(this.bounds.maxY, cy)),
        interactTarget: null,
      };
    };

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    if (this.canvas) this.canvas.addEventListener("click", this._onCanvasClick);
  }

  destroy() {
    this.stop();
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    if (this.canvas) this.canvas.removeEventListener("click", this._onCanvasClick);
  }

  // ---------------------------------------------------------------------------
  // Interaction & Trading
  // ---------------------------------------------------------------------------

  tryInteract() {
    // 1. Check nearby merchant stalls first
    let nearestStall = null;
    let bestDist = Infinity;
    for (const stall of this.stalls) {
      if (stall.isPlayerNear(this.player.x, this.player.y)) {
        const d = Math.hypot(this.player.x - stall.x, this.player.y - stall.y);
        if (d < bestDist) {
          bestDist = d;
          nearestStall = stall;
        }
      }
    }
    if (nearestStall) {
      this._executeTrade(nearestStall);
      return true;
    }

    // 2. Otherwise check nearby NPCs
    for (const npc of this.npcs) {
      if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) <= 88) {
        this._interactNPC(npc);
        return true;
      }
    }
    return false;
  }

  _executeTrade(stall) {
    const have = this.inventory[stall.inputItem] || 0;
    if (have >= stall.inputCount) {
      this.inventory[stall.inputItem] = have - stall.inputCount;
      if (this.inventory[stall.inputItem] <= 0) delete this.inventory[stall.inputItem];

      this.inventory[stall.outputItem] = (this.inventory[stall.outputItem] || 0) + stall.outputCount;
      this.gold += 15 * stall.outputCount;

      if (stall.triggerTradeFlash) stall.triggerTradeFlash(true);
      if (this.audio) this.audio.tradeSuccess();

      const outItem = window.getItem ? window.getItem(stall.outputItem) : null;
      this._spawnBurst(stall.x, stall.y - 36, outItem ? outItem.color : "#ffd166", 20);
      this._spawnFloatingText(
        `+${stall.outputCount} ${this._itemName(stall.outputItem)}`,
        stall.x,
        stall.y - 90,
        "#4ade80"
      );

      this._checkWinCondition();
      this._emitState();
    } else {
      if (stall.triggerTradeFlash) stall.triggerTradeFlash(false);
      if (this.audio) this.audio.tradeFailure();
      this.shakeTimer = 0.22;
      this.shakeIntensity = 6;

      this._spawnBurst(stall.x, stall.y - 24, "#ef4444", 10);
      this._spawnFloatingText(
        `Need ${stall.inputCount}x ${this._itemName(stall.inputItem)}!`,
        stall.x,
        stall.y - 90,
        "#fb7185"
      );
    }
  }

  _interactNPC(npc) {
    const gift = npc.interact ? npc.interact() : null;
    if (gift) {
      this.inventory[gift] = (this.inventory[gift] || 0) + 1;
      if (this.audio) this.audio.leafPickup();
      const item = window.getItem ? window.getItem(gift) : null;
      this._spawnBurst(npc.x, npc.y - 34, item ? item.color : "#ffd166", 16);
      this._spawnFloatingText(`Gift: +1 ${this._itemName(gift)}!`, npc.x, npc.y - 68, "#ffd166");
      this._checkWinCondition();
      this._emitState();
    }
  }

  _checkWinCondition() {
    const def = this.levels[this.currentLevel];
    if (!def || this.levelState !== "playing") return;
    if ((this.inventory[def.goal.item] || 0) >= def.goal.count) {
      this.levelState = "won";
      if (this.currentLevel < 5 && this.unlockedLevel <= this.currentLevel) {
        this.unlockedLevel = this.currentLevel + 1;
        this._saveUnlockedLevel();
      }
      if (this.audio) this.audio.levelVictoryFanfare();
      this._spawnBurst(this.player.x, this.player.y - 28, "#ffd166", 34);
      this._emitToast("Level Cleared!", `Unlocked Level ${Math.min(5, this.currentLevel + 1)}!`, "emerald");
      if (this.onLevelEnd) this.onLevelEnd("won", this.currentLevel, this.unlockedLevel);
      this._emitState();
    }
  }

  // ---------------------------------------------------------------------------
  // Update
  // ---------------------------------------------------------------------------

  update(dt) {
    this.totalTime += dt;

    if (this.world) this.world.update(dt);

    // Timer countdown during active play
    if (this.levelState === "playing") {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.levelState = "lost";
        if (this.audio) this.audio.loseChime();
        this._emitToast("Time's Up!", "The market gates closed before your trade.", "danger");
        if (this.onLevelEnd) this.onLevelEnd("lost", this.currentLevel, this.unlockedLevel);
        this._emitState();
      }
    }

    this._updatePlayer(dt);
    this._resolveCollisions();

    for (const stall of this.stalls) {
      if (stall.update) stall.update(dt, this.player);
    }
    for (const npc of this.npcs) {
      if (npc.update) npc.update(dt);
    }

    this._updateParticles(dt);
    this._updateFloatingTexts(dt);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }

  _updatePlayer(dt) {
    let mx = 0;
    let my = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) my -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) my += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) mx -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) mx += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
      this.player.target = null; // manual input overrides click-to-move
    } else if (this.player.target) {
      const dx = this.player.target.x - this.player.x;
      const dy = this.player.target.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 10) {
        const it = this.player.target.interactTarget;
        this.player.target = null;
        if (it) {
          if (this.stalls.includes(it)) this._executeTrade(it);
          else if (this.npcs.includes(it)) this._interactNPC(it);
        }
      } else {
        mx = dx / dist;
        my = dy / dist;
      }
    }

    if (this.levelState !== "playing") {
      mx = 0;
      my = 0;
    }

    this.player.moving = mx !== 0 || my !== 0;
    if (this.player.moving) {
      this.player.x += mx * this.player.speed * dt;
      this.player.y += my * this.player.speed * dt;
      if (Math.abs(mx) > 0.05) this.player.facing = mx >= 0 ? 1 : -1;
      this.player.walkPhase += dt * 11;
    }

    // Clamp to walkable plaza bounds
    this.player.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.player.x));
    this.player.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.player.y));
  }

  _resolveCollisions() {
    const p = this.player;

    // Collide against rectangular merchant stall counters
    for (const s of this.stalls) {
      const halfW = (s.width || 144) * 0.5 + p.radius * 0.4;
      const minX = s.x - halfW;
      const maxX = s.x + halfW;
      const minY = s.y - 24;
      const maxY = s.y + 30;

      const closestX = Math.max(minX, Math.min(p.x, maxX));
      const closestY = Math.max(minY, Math.min(p.y, maxY));
      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < p.radius * p.radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const overlap = p.radius - dist;
        p.x += (dx / dist) * overlap;
        p.y += (dy / dist) * overlap;
      }
    }

    // Collide against circular plaza props (cauldrons, lampposts)
    for (const prop of this.props) {
      const dx = p.x - prop.x;
      const dy = p.y - prop.y;
      const minDist = p.radius + prop.radius;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 0;
        const overlap = minDist - dist;
        p.x += nx * overlap;
        p.y += ny * overlap;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // VFX: Trade Bursts & Floating Texts
  // ---------------------------------------------------------------------------

  _spawnBurst(x, y, color = "#ffd166", count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        r: 2.5 + Math.random() * 3.8,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  _spawnFloatingText(text, x, y, color = "#fef3c7") {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -48,
      color,
      life: 1.25,
      maxLife: 1.25,
    });
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 180 * dt; // soft sparkle gravity
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  _updateFloatingTexts(dt) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Depth-Sorted (Stacked 2.5D) Rendering
  // ---------------------------------------------------------------------------

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // 1. Background 2.5D market plaza
    if (this.world) {
      this.world.draw(ctx, this.width, this.height);
    } else {
      ctx.fillStyle = "#160e1f";
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Depth-sorted draw list (sorted by ground Y coordinate)
    const renderables = [];
    for (const s of this.stalls) {
      renderables.push({ sortY: s.y + 18, draw: () => s.draw(ctx) });
    }
    for (const n of this.npcs) {
      renderables.push({ sortY: n.y, draw: () => n.draw(ctx) });
    }
    renderables.push({ sortY: this.player.y, draw: () => this._drawPlayer(ctx) });

    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const r of renderables) r.draw();

    // 3. VFX particles & floating texts on top
    this._drawParticles(ctx);
    this._drawFloatingTexts(ctx);

    ctx.restore();
  }

  _drawPlayer(ctx) {
    const p = this.player;
    const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 5 : Math.sin(this.totalTime * 3) * 1.6;
    const legSwing = p.moving ? Math.sin(p.walkPhase) * 5 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle player aura ring
    ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Boots
    ctx.fillStyle = "#29180e";
    ctx.beginPath();
    ctx.ellipse(-6 + legSwing * 0.5, -2, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(6 - legSwing * 0.5, -2, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -bob);
    ctx.scale(p.facing, 1);

    // Anime traveler cloak (deep emerald with gold trim)
    ctx.fillStyle = "#0f766e";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(15, -4);
    ctx.quadraticCurveTo(0, 2, -15, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Leather satchel strap
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, -28);
    ctx.lineTo(8, -10);
    ctx.stroke();

    // Head
    ctx.fillStyle = "#ffe5cc";
    ctx.beginPath();
    ctx.arc(0, -45, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair / merchant hood
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(-1, -47, 12, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(10, -40);
    ctx.quadraticCurveTo(0, -46, -11, -39);
    ctx.closePath();
    ctx.fill();

    // Expressive eye
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(5, -44, 2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(5.5, -45, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Scarf tail fluttering
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.roundRect(-12, -36, 18, 5, 2.5);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  _drawParticles(ctx) {
    ctx.save();
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * alpha + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawFloatingTexts(ctx) {
    ctx.save();
    ctx.font = '800 15px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "rgba(10, 6, 12, 0.9)";
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  _emitState() {
    if (!this.onStateChange) return;
    const def = this.levels[this.currentLevel];
    this.onStateChange({
      level: this.currentLevel,
      levelName: def ? def.name : "",
      unlockedLevel: this.unlockedLevel,
      levelState: this.levelState,
      timeLeft: this.timeLeft,
      gold: this.gold,
      inventory: { ...this.inventory },
      goal: def ? def.goal : null,
    });
  }

  _emitToast(title, message, tone = "gold") {
    if (this.onToast) this.onToast(title, message, tone);
  }
}

window.GoblinMarketGame = GoblinMarketGame;
