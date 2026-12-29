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
    this.upgrades = options.upgrades || (window.UpgradeStore ? new window.UpgradeStore() : null);
    this.world = window.MarketWorld ? new window.MarketWorld(this.width, this.height) : null;

    // Logical viewport size & dynamic fullscreen scaling transform
    this.viewScale = 1;
    this.viewOffsetX = 0;
    this.viewOffsetY = 0;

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

    // Player state (extracted into js/player.js)
    this.player = window.Player
      ? new window.Player(this.width * 0.5, this.height * 0.72)
      : {
          x: this.width * 0.5,
          y: this.height * 0.72,
          radius: 18,
          speed: 245,
          facing: 1,
          walkPhase: 0,
          moving: false,
          target: null,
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
    this.shops = [];
    this.leafBushes = [];
    this.npcs = [];
    this.fogZones = [];
    this.pickpockets = [];
    this.props = []; // solid collision circles (cauldrons, lampposts)
    this.particles = [];
    this.floatingTexts = [];
    this.inventory = {};
    this.gold = this.upgrades ? this.upgrades.gold : 0;
    this.score = 0;
    this.selectedSlot = 0;

    // Subtle screen shake on trade fail / rumble
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    // Shifting arcane street barriers state (Level 2 labyrinth)
    this.barrierConfig = null;
    this.barrierLayoutIndex = 0;
    this.barrierTimer = 0;
    this.barrierWarningTriggered = false;
    this.barrierRise = 1;
    this.activeBarriers = [];
    this.nextBarriers = [];

    this._bindEvents();
    this.handleResize();
    this.loadLevel(this.currentLevel);
  }

  // ---------------------------------------------------------------------------
  // Level Definitions & Lock Persistence (Levels 1–5)
  // ---------------------------------------------------------------------------

  _loadUnlockedLevel() {
    try {
      const saved = parseInt(localStorage.getItem(this.storageKey) || "1", 10);
      return Number.isFinite(saved) ? Math.max(1, Math.min(7, saved)) : 1;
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
    if (window.MARKET_LEVELS) {
      return window.MARKET_LEVELS;
    }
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
        shiftingBarriers: {
          cycleInterval: 10.0,
          warningDuration: 2.5,
          layouts: [
            {
              name: "Twin Arc Gate",
              barriers: [
                { id: "l2_a1", x: 250, y: 540, w: 195, h: 32 },
                { id: "l2_a2", x: 835, y: 540, w: 195, h: 32 },
                { id: "l2_a3", x: 622, y: 585, w: 36, h: 85 },
              ],
            },
            {
              name: "Serpent Courtyard",
              barriers: [
                { id: "l2_b1", x: 620, y: 365, w: 40, h: 155 },
                { id: "l2_b2", x: 420, y: 555, w: 36, h: 112 },
                { id: "l2_b3", x: 824, y: 555, w: 36, h: 112 },
              ],
            },
            {
              name: "Sanctum Crossroad",
              barriers: [
                { id: "l2_c1", x: 480, y: 505, w: 320, h: 34 },
                { id: "l2_c2", x: 185, y: 600, w: 190, h: 32 },
                { id: "l2_c3", x: 905, y: 600, w: 190, h: 32 },
              ],
            },
          ],
        },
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
    const bonusTime = this.upgrades ? this.upgrades.getBonusTimeSeconds() : 0;
    this.timeLeft = def.timeLimit + bonusTime;
    this.inventory = { ...def.startInventory };
    const bonusHerbs = this.upgrades ? this.upgrades.getBonusStartingHerbs() : 0;
    if (bonusHerbs > 0) {
      this.inventory.herb = (this.inventory.herb || 0) + bonusHerbs;
    }
    this.particles = [];
    this.floatingTexts = [];

    // Spawn player in front of the central rune circle
    this.player.x = this.width * 0.5;
    this.player.y = this.height * 0.78;
    this.player.speed = 245 * (this.upgrades ? this.upgrades.getSpeedMultiplier() : 1);
    this.player.target = null;

    // Build stalls
    this.stalls = def.stalls.map((s) =>
      window.MerchantStall ? new window.MerchantStall(s) : s
    );

    // Build browse-only anime street shops flanking the plaza
    this.shops = window.createStreetShops
      ? window.createStreetShops(this.width, this.height)
      : [];

    // Glowing Moonleaf Herb bushes placed beside the veggie and fruit street shops
    const regrowDur = 8.0 * (this.upgrades ? this.upgrades.getRegrowMultiplier() : 1);
    this.leafBushes = window.CollectibleLeaf
      ? [
          new window.CollectibleLeaf({ id: "bush_left_1", x: this.width * 0.23, y: this.height * 0.72, regrowDuration: regrowDur }),
          new window.CollectibleLeaf({ id: "bush_right_1", x: this.width * 0.77, y: this.height * 0.72, regrowDuration: regrowDur }),
        ]
      : [];

    // Build wandering NPCs
    this.npcs = (def.npcs || []).map((n) =>
      window.LivingNPC ? new window.LivingNPC(n) : n
    );

    // Build purple twilight fog slow zones (Levels 4 & 7)
    this.fogZones = (def.fogZones || []).map((z) => ({ ...z }));

    // Build patrolling red-cloaked Goblin Pickpocket hazards (Levels 5–7)
    this.pickpockets = (def.pickpockets || []).map((pp) =>
      window.GoblinPickpocket ? new window.GoblinPickpocket(pp) : pp
    );

    // Solid props matching world.js cauldrons & front lampposts
    this.props = [
      { x: this.width * 0.21, y: this.height * 0.64, radius: 34 },
      { x: this.width * 0.79, y: this.height * 0.66, radius: 36 },
      { x: this.width * 0.13, y: this.height * 0.54, radius: 14 },
      { x: this.width * 0.87, y: this.height * 0.54, radius: 14 },
    ];

    // Initialize shifting arcane barriers if the level defines them
    if (def.shiftingBarriers && def.shiftingBarriers.layouts.length > 0) {
      this.barrierConfig = def.shiftingBarriers;
      this.barrierLayoutIndex = 0;
      this.barrierTimer = def.shiftingBarriers.cycleInterval;
      this.barrierWarningTriggered = false;
      this.barrierRise = 1;
      const layouts = def.shiftingBarriers.layouts;
      this.activeBarriers = layouts[0].barriers.map((b) => ({ ...b }));
      this.nextBarriers = layouts[1 % layouts.length].barriers.map((b) => ({ ...b }));
      this._ensurePlayerUnstuck();
    } else {
      this.barrierConfig = null;
      this.barrierLayoutIndex = 0;
      this.barrierTimer = 0;
      this.barrierWarningTriggered = false;
      this.barrierRise = 1;
      this.activeBarriers = [];
      this.nextBarriers = [];
    }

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

    this._onResize = () => this.handleResize();

    this._onCanvasClick = (e) => {
      if (!this.canvas || this.levelState !== "playing") return;
      const rect = this.canvas.getBoundingClientRect();
      const dispX = e.clientX - rect.left;
      const dispY = e.clientY - rect.top;
      // Convert viewport coordinates to logical 1280x720 world coordinates cleanly
      const scale = Math.min(rect.width / this.width, rect.height / this.height) || 1;
      const offsetX = (rect.width - this.width * scale) * 0.5;
      const offsetY = (rect.height - this.height * scale) * 0.5;
      const cx = (dispX - offsetX) / scale;
      const cy = (dispY - offsetY) / scale;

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

      // Check if clicking a glowing Moonleaf Herb bush
      for (const bush of this.leafBushes) {
        if (Math.hypot(cx - bush.x, cy - (bush.y - 10)) <= 44) {
          if (bush.isPlayerNear(this.player.x, this.player.y)) {
            this._gatherLeaf(bush);
          } else {
            this.player.target = { x: bush.x, y: bush.y + 8, interactTarget: bush };
          }
          return;
        }
      }

      // Check if clicking a browse-only street shop directly
      for (const shop of this.shops) {
        if (Math.hypot(cx - shop.x, cy - (shop.y - 30)) <= 105) {
          if (shop.isPlayerNear(this.player.x, this.player.y)) {
            this._browseShop(shop);
          } else {
            this.player.target = { x: shop.x, y: shop.y + 44, interactTarget: shop };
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
    window.addEventListener("resize", this._onResize);
    if (this.canvas) this.canvas.addEventListener("click", this._onCanvasClick);
  }

  handleResize() {
    if (!this.canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    this.canvas.width = Math.round(vw * dpr);
    this.canvas.height = Math.round(vh * dpr);
    const scale = Math.min(this.canvas.width / this.width, this.canvas.height / this.height);
    this.viewScale = scale;
    this.viewOffsetX = (this.canvas.width - this.width * scale) * 0.5;
    this.viewOffsetY = (this.canvas.height - this.height * scale) * 0.5;
  }

  purchaseUpgrade(id) {
    if (!this.upgrades) return { ok: false, reason: "missing" };
    const res = this.upgrades.purchase(id);
    if (res.ok) {
      this.gold = this.upgrades.gold;
      this.player.speed = 245 * this.upgrades.getSpeedMultiplier();
      if (this.audio && this.audio.tradeSuccess) this.audio.tradeSuccess();
      this._emitToast("Upgrade Purchased!", `Upgraded to Rank ${res.rank}.`, "emerald");
      this._emitState();
    } else if (this.audio && this.audio.tradeFailure) {
      this.audio.tradeFailure();
    }
    return res;
  }

  destroy() {
    this.stop();
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("resize", this._onResize);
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

    // 2. Check nearby glowing Moonleaf Herb bushes
    for (const bush of this.leafBushes) {
      if (bush.isReady && bush.isPlayerNear(this.player.x, this.player.y)) {
        this._gatherLeaf(bush);
        return true;
      }
    }

    // 3. Otherwise check nearby browse-only street shops
    for (const shop of this.shops) {
      if (shop.isPlayerNear(this.player.x, this.player.y)) {
        this._browseShop(shop);
        return true;
      }
    }

    // 3. Otherwise check nearby NPCs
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
      const mult = this.upgrades ? this.upgrades.getRewardMultiplier() : 1;
      const earnedGold = Math.round(15 * stall.outputCount * mult);
      const earnedScore = Math.round(40 * stall.outputCount * mult);
      this.score += earnedScore;
      this.gold = this.upgrades ? this.upgrades.addGold(earnedGold) : this.gold + earnedGold;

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

  _gatherLeaf(bush) {
    if (!bush || !bush.harvest) return;
    const reward = bush.harvest();
    if (!reward) return;

    this.inventory[reward.item] = (this.inventory[reward.item] || 0) + reward.count;
    const mult = this.upgrades ? this.upgrades.getRewardMultiplier() : 1;
    const earnedScore = Math.round(reward.score * mult);
    const earnedGold = Math.round(reward.gold * mult);
    this.score += earnedScore;
    this.gold = this.upgrades ? this.upgrades.addGold(earnedGold) : this.gold + earnedGold;

    if (this.audio && this.audio.leafPickup) this.audio.leafPickup();
    this._spawnBurst(bush.x, bush.y - 16, "#4ade80", 14);
    this._spawnFloatingText(
      `+${reward.count} Herb · +${earnedGold}g · +${earnedScore}pts`,
      bush.x,
      bush.y - 48,
      "#bbf7d0"
    );
    this._checkWinCondition();
    this._emitState();
  }

  _browseShop(shop) {
    if (!shop || !shop.interact) return;
    const msg = shop.interact();
    if (this.audio && this.audio.leafPickup) this.audio.leafPickup();
    this._emitToast(shop.name, msg, "gold");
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
      const mult = this.upgrades ? this.upgrades.getRewardMultiplier() : 1;
      const baseReward = def.goldReward || 50 * this.currentLevel;
      const clearBonus = Math.round(baseReward * mult);
      this.gold = this.upgrades ? this.upgrades.addGold(clearBonus) : this.gold + clearBonus;
      if (this.currentLevel < 7 && this.unlockedLevel <= this.currentLevel) {
        this.unlockedLevel = this.currentLevel + 1;
        this._saveUnlockedLevel();
      }
      if (this.audio) this.audio.levelVictoryFanfare();
      this._spawnBurst(this.player.x, this.player.y - 28, "#ffd166", 34);
      this._emitToast("Level Cleared!", `+${clearBonus} Goblin Gold! Unlocked Level ${Math.min(7, this.currentLevel + 1)}!`, "emerald");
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

    this._updateShiftingBarriers(dt);
    this._updatePlayer(dt);
    this._resolveCollisions();

    for (const stall of this.stalls) {
      if (stall.update) stall.update(dt, this.player);
    }
    for (const shop of this.shops) {
      if (shop.update) shop.update(dt, this.player);
    }
    for (const bush of this.leafBushes) {
      if (bush.update) bush.update(dt, this.player);
    }
    for (const npc of this.npcs) {
      if (npc.update) npc.update(dt);
    }
    for (const pp of this.pickpockets) {
      if (pp.update) pp.update(dt);
      if (this.levelState === "playing" && pp.trySteal) {
        const stolen = pp.trySteal(this.player);
        if (stolen > 0) {
          this.score = Math.max(0, this.score - stolen);
          if (this.audio) this.audio.tradeFailure();
          this.shakeTimer = 0.25;
          this.shakeIntensity = 6;
          this._spawnBurst(this.player.x, this.player.y - 24, "#e11d48", 12);
          this._spawnFloatingText(`Pickpocket! -${stolen} pts`, this.player.x, this.player.y - 62, "#fb7185");
          this._emitState();
        }
      }
    }

    this._updateParticles(dt);
    this._updateFloatingTexts(dt);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }

  _updateShiftingBarriers(dt) {
    if (!this.barrierConfig || this.levelState !== "playing") return;

    const cfg = this.barrierConfig;
    const layouts = cfg.layouts;
    if (!layouts || layouts.length === 0) return;

    // Smooth rise animation after a layout shift
    if (this.barrierRise < 1) {
      this.barrierRise = Math.min(1, this.barrierRise + dt * 3.8);
    }

    this.barrierTimer -= dt;

    // Trigger 2.5-second pulsing warning alert once per cycle
    if (this.barrierTimer <= cfg.warningDuration && !this.barrierWarningTriggered) {
      this.barrierWarningTriggered = true;
      if (this.audio && this.audio.shiftingBarrierWarning) {
        this.audio.shiftingBarrierWarning();
      }
      this._spawnFloatingText(
        "Barriers Shifting!",
        this.player.x,
        this.player.y - 68,
        "#fb7185"
      );
    }

    // Cycle to the next labyrinth layout
    if (this.barrierTimer <= 0) {
      this.barrierLayoutIndex = (this.barrierLayoutIndex + 1) % layouts.length;
      const nextIdx = (this.barrierLayoutIndex + 1) % layouts.length;
      const newLayout = layouts[this.barrierLayoutIndex];

      this.activeBarriers = newLayout.barriers.map((b) => ({ ...b }));
      this.nextBarriers = layouts[nextIdx].barriers.map((b) => ({ ...b }));
      this.barrierTimer = cfg.cycleInterval;
      this.barrierWarningTriggered = false;
      this.barrierRise = 0;

      if (this.audio && this.audio.geometryShiftRumble) {
        this.audio.geometryShiftRumble();
      }
      this.shakeTimer = 0.42;
      this.shakeIntensity = 7;

      // Spawn arcane burst sparks along each newly raised barrier
      for (const b of this.activeBarriers) {
        this._spawnBurst(b.x + b.w * 0.5, b.y + b.h * 0.5, "#c084fc", 10);
      }
      this._spawnFloatingText(
        newLayout.name || "Labyrinth Shifted!",
        this.width * 0.5,
        this.height * 0.42,
        "#7dd3fc"
      );

      // Immediately push the player safely clear of any newly materialized walls
      this._ensurePlayerUnstuck();
      this._emitState();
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
          else if (this.leafBushes.includes(it)) this._gatherLeaf(it);
          else if (this.shops.includes(it)) this._browseShop(it);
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
      // Purple twilight fog patches slow movement inside mist (Levels 4 & 7)
      let fogMult = 1;
      for (const z of this.fogZones) {
        const nx = (this.player.x - z.x) / Math.max(1, z.rx);
        const ny = (this.player.y - z.y) / Math.max(1, z.ry);
        if (nx * nx + ny * ny <= 1) {
          fogMult = 0.52;
          break;
        }
      }
      this.player.x += mx * this.player.speed * fogMult * dt;
      this.player.y += my * this.player.speed * fogMult * dt;
      if (Math.abs(mx) > 0.05) this.player.facing = mx >= 0 ? 1 : -1;
      this.player.walkPhase += dt * 11 * (fogMult < 1 ? 0.65 : 1);
    }

    // Clamp to walkable plaza bounds
    this.player.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.player.x));
    this.player.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.player.y));
  }

  _resolveCollisions() {
    const p = this.player;

    // Run iterative relaxation so pushing out of one obstacle never shoves into another
    for (let iter = 0; iter < 4; iter++) {
      // Collide against rectangular merchant stall counters
      for (const s of this.stalls) {
        const halfW = (s.width || 144) * 0.5 + p.radius * 0.4;
        this._pushOutFromRect(p, s.x - halfW, s.y - 24, halfW * 2, 54);
      }

      // Collide against shifting arcane street barriers
      for (const b of this.activeBarriers) {
        this._pushOutFromRect(p, b.x, b.y, b.w, b.h);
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

      // Keep inside walkable plaza bounds
      p.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, p.x));
      p.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, p.y));
    }
  }

  /**
   * Circle-vs-AABB safe push-out resolution.
   * Handles both edge contacts and the exact-inside case (e.g., when a barrier rises on the player).
   */
  _pushOutFromRect(p, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(p.x, rx + rw));
    const closestY = Math.max(ry, Math.min(p.y, ry + rh));
    const dx = p.x - closestX;
    const dy = p.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= p.radius * p.radius) return false;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const overlap = p.radius - dist;
      p.x += (dx / dist) * overlap;
      p.y += (dy / dist) * overlap;
      return true;
    }

    // Center is strictly inside the rectangle: pick the shortest safe exit side
    const pad = p.radius + 3;
    const candidates = [
      { x: rx - pad, y: p.y, dist: Math.abs(p.x - (rx - pad)) },
      { x: rx + rw + pad, y: p.y, dist: Math.abs(rx + rw + pad - p.x) },
      { x: p.x, y: ry - pad, dist: Math.abs(p.y - (ry - pad)) },
      { x: p.x, y: ry + rh + pad, dist: Math.abs(ry + rh + pad - p.y) },
    ].sort((a, b) => a.dist - b.dist);

    const safe = candidates.find((c) => this._isPositionClear(c.x, c.y, p.radius));
    const chosen = safe || candidates[0];
    p.x = chosen.x;
    p.y = chosen.y;
    return true;
  }

  _isPositionClear(x, y, radius) {
    if (
      x < this.bounds.minX ||
      x > this.bounds.maxX ||
      y < this.bounds.minY ||
      y > this.bounds.maxY
    ) {
      return false;
    }
    for (const s of this.stalls) {
      const halfW = (s.width || 144) * 0.5 + radius * 0.4;
      const cx = Math.max(s.x - halfW, Math.min(x, s.x + halfW));
      const cy = Math.max(s.y - 24, Math.min(y, s.y + 30));
      if ((x - cx) ** 2 + (y - cy) ** 2 < radius * radius) return false;
    }
    for (const b of this.activeBarriers) {
      const cx = Math.max(b.x, Math.min(x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(y, b.y + b.h));
      if ((x - cx) ** 2 + (y - cy) ** 2 < radius * radius) return false;
    }
    for (const prop of this.props) {
      if (Math.hypot(x - prop.x, y - prop.y) < radius + prop.radius) return false;
    }
    return true;
  }

  /**
   * Guarantees the player is never trapped after a labyrinth geometry shift.
   */
  _ensurePlayerUnstuck() {
    const p = this.player;
    this._resolveCollisions();
    if (this._isPositionClear(p.x, p.y, p.radius)) return;

    // Expanding radial search around the player's current position
    for (let r = 24; r <= 240; r += 20) {
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const a = (Math.PI * 2 * i) / steps;
        const tx = p.x + Math.cos(a) * r;
        const ty = p.y + Math.sin(a) * r;
        if (this._isPositionClear(tx, ty, p.radius)) {
          p.x = tx;
          p.y = ty;
          p.target = null;
          return;
        }
      }
    }

    // Ultimate fallback: safe plaza spawn point
    p.x = this.width * 0.5;
    p.y = this.height * 0.78;
    p.target = null;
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

    // Fill edge-to-edge backdrop in deep twilight indigo
    ctx.save();
    ctx.fillStyle = "#0d0b26";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply aspect-ratio-preserving scale & centering transform
    ctx.translate(this.viewOffsetX, this.viewOffsetY);
    ctx.scale(this.viewScale, this.viewScale);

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

    // 1b. Purple twilight fog slow zones (Levels 4 & 7)
    if (this.world && this.fogZones.length > 0 && this.world.drawFogZones) {
      this.world.drawFogZones(ctx, this.fogZones);
    }

    // 1c. Telegraph outlines on the floor for the upcoming barrier layout
    const shiftState = this._getShiftState();
    if (this.world && shiftState.active && shiftState.isWarning && this.world.drawBarrierTelegraphs) {
      this.world.drawBarrierTelegraphs(ctx, this.nextBarriers, shiftState.warningProgress);
    }

    // 2. Depth-sorted draw list (sorted by ground Y coordinate)
    const renderables = [];
    for (const s of this.stalls) {
      renderables.push({ sortY: s.y + 18, draw: () => s.draw(ctx) });
    }
    for (const shop of this.shops) {
      renderables.push({ sortY: shop.y + 20, draw: () => shop.draw(ctx) });
    }
    for (const bush of this.leafBushes) {
      renderables.push({ sortY: bush.y + 6, draw: () => bush.draw(ctx) });
    }
    if (this.world && this.world.drawBarrier) {
      for (const b of this.activeBarriers) {
        renderables.push({
          sortY: b.y + b.h,
          draw: () =>
            this.world.drawBarrier(
              ctx,
              b,
              this.barrierRise,
              shiftState.isWarning,
              shiftState.warningProgress
            ),
        });
      }
    }
    for (const n of this.npcs) {
      renderables.push({ sortY: n.y, draw: () => n.draw(ctx) });
    }
    for (const pp of this.pickpockets) {
      renderables.push({ sortY: pp.y, draw: () => pp.draw(ctx) });
    }
    renderables.push({ sortY: this.player.y, draw: () => this._drawPlayer(ctx) });

    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const r of renderables) r.draw();

    // 3. Foreground anime villager & goblin crowds in bottom corners
    if (this.world && this.world.drawForegroundCrowds) {
      this.world.drawForegroundCrowds(ctx);
    }

    // 4. VFX particles & floating texts on top
    this._drawParticles(ctx);
    this._drawFloatingTexts(ctx);

    // 5. Shifting barrier countdown & 2.5s pulsing warning bar
    if (this.world && shiftState.active && this.world.drawShiftWarningBar) {
      this.world.drawShiftWarningBar(ctx, shiftState);
    }

    ctx.restore();
  }

  _getShiftState() {
    if (!this.barrierConfig) {
      return { active: false, isWarning: false, warningProgress: 0 };
    }
    const { cycleInterval, warningDuration, layouts } = this.barrierConfig;
    const isWarning = this.levelState === "playing" && this.barrierTimer <= warningDuration;
    const warningProgress = isWarning
      ? Math.max(0, Math.min(1, (warningDuration - this.barrierTimer) / warningDuration))
      : 0;
    return {
      active: true,
      timeLeft: this.barrierTimer,
      interval: cycleInterval,
      warningDuration,
      isWarning,
      warningProgress,
      layoutIndex: this.barrierLayoutIndex,
      layoutCount: layouts.length,
    };
  }

  _drawPlayer(ctx) {
    if (this.player && typeof this.player.draw === "function") {
      this.player.draw(ctx, this.totalTime);
      return;
    }
    // Minimal fallback if js/player.js is not loaded
    ctx.save();
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.arc(this.player.x, this.player.y - 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawParticles(ctx) {
    ctx.save();
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = "#140c18";
      ctx.lineWidth = 1.2;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * alpha + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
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
      score: this.score,
      upgrades: this.upgrades ? this.upgrades.getSummary() : null,
      inventory: { ...this.inventory },
      goal: def ? def.goal : null,
      barrierShift: this._getShiftState(),
    });
  }

  _emitToast(title, message, tone = "gold") {
    if (this.onToast) this.onToast(title, message, tone);
  }
}

window.GoblinMarketGame = GoblinMarketGame;
