/**
 * Goblin Market — Phase 5: Merchant Stalls & Living Town NPCs
 * Exposes `MerchantStall` and `LivingNPC` classes for interactive trading
 * stalls and wandering plaza visitors that browse and share tips or gifts.
 */

class MerchantStall {
  /**
   * @param {object} config
   * @param {string} config.id
   * @param {string} config.name - Display nameplate text
   * @param {number} config.x - Center X on plaza
   * @param {number} config.y - Counter base Y on plaza
   * @param {string} config.inputItem - Item ID required from player (e.g. "herb")
   * @param {number} [config.inputCount=1]
   * @param {string} config.outputItem - Item ID given to player (e.g. "potion")
   * @param {number} [config.outputCount=1]
   * @param {string} [config.awningColor="#8b2635"]
   * @param {string} [config.stripeColor="#f5e6c8"]
   * @param {string} [config.keeperColor="#4ade80"] - Goblin/keeper skin or cloak accent
   * @param {number} [config.interactRadius=92]
   */
  constructor(config = {}) {
    this.id = config.id || `stall_${Math.random().toString(36).slice(2, 7)}`;
    this.name = config.name || "Goblin Stall";
    this.x = config.x ?? 640;
    this.y = config.y ?? 420;
    this.width = config.width ?? 144;
    this.height = config.height ?? 108;

    this.inputItem = config.inputItem || "herb";
    this.inputCount = config.inputCount ?? 1;
    this.outputItem = config.outputItem || "potion";
    this.outputCount = config.outputCount ?? 1;

    this.awningColor = config.awningColor || "#8b2635";
    this.stripeColor = config.stripeColor || "#f5e6c8";
    this.keeperColor = config.keeperColor || "#65a30d";
    this.interactRadius = config.interactRadius ?? 96;

    this.time = 0;
    this.playerNear = false;
    this.hoverPulse = 0;

    // Expanding ring effect on trade attempt
    this.flashTimer = 0;
    this.flashDuration = 0.55;
    this.flashColor = "#ffd166";
  }

  /** Trigger the expanding ring flash around the stall after a trade. */
  triggerTradeFlash(success = true) {
    this.flashTimer = this.flashDuration;
    this.flashColor = success ? "#4ade80" : "#ef4444";
  }

  /** Check whether a point (e.g., player position) is within trade range. */
  isPlayerNear(px, py) {
    const dx = px - this.x;
    const dy = py - (this.y + 18);
    return Math.hypot(dx, dy) <= this.interactRadius;
  }

  update(dt, playerPos = null) {
    const d = Math.min(0.05, Math.max(0, dt || 0));
    this.time += d;

    if (playerPos) {
      this.playerNear = this.isPlayerNear(playerPos.x, playerPos.y);
    }

    const targetHover = this.playerNear ? 1 : 0;
    this.hoverPulse += (targetHover - this.hoverPulse) * Math.min(1, d * 10);

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - d);
    }
  }

  draw(ctx) {
    const ink = "#140c18";
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 1. Warm golden lantern light pool cast by each merchant stall
    const pool = ctx.createRadialGradient(0, 22, 12, 0, 22, this.width * 0.92);
    pool.addColorStop(0, "rgba(255, 214, 112, 0.24)");
    pool.addColorStop(0.55, "rgba(251, 146, 60, 0.08)");
    pool.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(0, 22, this.width * 0.92, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1b. Crisp contact ground shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 26, this.width * 0.56, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Trade flash ring (expanding halo)
    if (this.flashTimer > 0) {
      const p = 1 - this.flashTimer / this.flashDuration;
      const ringR = 54 + p * 68;
      ctx.save();
      ctx.strokeStyle = this.flashColor;
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.lineWidth = 6 * (1 - p * 0.6);
      ctx.shadowColor = this.flashColor;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(0, 14, ringR, ringR * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Subtle interact highlight ring when player is near
    if (this.hoverPulse > 0.04) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 209, 102, ${(0.55 * this.hoverPulse).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 18, this.width * 0.6, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Timber support posts with crisp dark ink outlines
    const halfW = this.width * 0.5;
    ctx.fillStyle = "#4d2c19";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-halfW + 8, -76, 9, 98);
    ctx.strokeRect(-halfW + 8, -76, 9, 98);
    ctx.fillRect(halfW - 17, -76, 9, 98);
    ctx.strokeRect(halfW - 17, -76, 9, 98);

    // 5. Merchant keeper behind counter (subtle idle bob)
    this._drawKeeper(ctx);

    // 6. Wooden counter body
    this._drawCounter(ctx, halfW);

    // 7. Striped awning with scalloped trim
    this._drawAwning(ctx, halfW);

    // 8. Carved wooden nameplate plaque
    this._drawNameplate(ctx);

    // 9. Floating trade speech bubble (input -> output)
    this._drawTradeBubble(ctx);

    // 10. [E] interaction prompt when player is nearby
    if (this.hoverPulse > 0.08) {
      this._drawInteractPrompt(ctx);
    }

    ctx.restore();
  }

  _drawKeeper(ctx) {
    const ink = "#140c18";
    const bob = Math.sin(this.time * 2.8 + this.x * 0.02) * 2.2;
    ctx.save();
    ctx.translate(0, -24 + bob);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;

    // Cloak/shoulders
    ctx.fillStyle = "#3b2338";
    ctx.beginPath();
    ctx.ellipse(0, 12, 22, 16, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Goblin ears with ink outline
    ctx.fillStyle = this.keeperColor;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(-27, -15);
    ctx.lineTo(-14, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(27, -15);
    ctx.lineTo(14, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head with cel highlight
    ctx.fillStyle = this.keeperColor;
    ctx.beginPath();
    ctx.arc(0, -6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.beginPath();
    ctx.ellipse(-5, -11, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -6, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing anime merchant eyes
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(-5, -8, 2.8, 0, Math.PI * 2);
    ctx.arc(5, -8, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Sly smile
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -2, 5.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Inked merchant hat
    ctx.fillStyle = "#4d2c19";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-17, -17);
    ctx.lineTo(0, -35);
    ctx.lineTo(17, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -17);
    ctx.lineTo(18, -17);
    ctx.stroke();

    ctx.restore();
  }

  _drawCounter(ctx, halfW) {
    const ink = "#140c18";
    // Cel-shaded wooden counter front
    ctx.fillStyle = "#6d4628";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-halfW + 4, -8, this.width - 8, 34, 4);
    ctx.fill();

    // Lower hard shadow band
    ctx.fillStyle = "#3b2314";
    ctx.fillRect(-halfW + 6, 12, this.width - 12, 13);
    ctx.beginPath();
    ctx.roundRect(-halfW + 4, -8, this.width - 8, 34, 4);
    ctx.stroke();

    // Horizontal wood plank grooves
    ctx.strokeStyle = "rgba(20, 12, 24, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-halfW + 6, 4);
    ctx.lineTo(halfW - 6, 4);
    ctx.moveTo(-halfW + 6, 15);
    ctx.lineTo(halfW - 6, 15);
    ctx.stroke();

    // Counter tabletop slab with warm highlight
    ctx.fillStyle = "#9c683c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-halfW - 2, -16, this.width + 4, 11, 3);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 232, 190, 0.28)";
    ctx.fillRect(-halfW + 2, -14.5, this.width - 4, 3.5);
    ctx.beginPath();
    ctx.roundRect(-halfW - 2, -16, this.width + 4, 11, 3);
    ctx.stroke();

    // Brass corner studs
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.3;
    [
      [-halfW + 10, -2],
      [halfW - 10, -2],
      [-halfW + 10, 20],
      [halfW - 10, 20],
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  _drawAwning(ctx, halfW) {
    const ink = "#140c18";
    const sway = Math.sin(this.time * 1.9 + this.x * 0.01) * 1.6;
    const topY = -88;
    const botY = -58 + sway * 0.4;
    const stripes = 7;
    const awW = this.width + 18;
    const sw = awW / stripes;
    const startX = -awW * 0.5;

    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? this.awningColor : this.stripeColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(startX + i * sw + 4, topY);
      ctx.lineTo(startX + (i + 1) * sw - 4 + (i === stripes - 1 ? 4 : 0), topY);
      ctx.lineTo(startX + (i + 1) * sw + sway, botY);
      ctx.lineTo(startX + i * sw + sway, botY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scalloped bottom valance with ink outline
      ctx.beginPath();
      ctx.arc(startX + (i + 0.5) * sw + sway, botY, sw * 0.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();

      // Cel highlight near upper edge
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.beginPath();
      ctx.moveTo(startX + i * sw + 5, topY + 2);
      ctx.lineTo(startX + (i + 1) * sw - 3, topY + 2);
      ctx.lineTo(startX + (i + 1) * sw - 1 + sway * 0.3, topY + 10);
      ctx.lineTo(startX + i * sw + 3 + sway * 0.3, topY + 10);
      ctx.closePath();
      ctx.fill();
    }

    // Hanging warm golden stall lantern under left corner
    const lx = startX + 16;
    const ly = botY + 18;
    const lh = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    lh.addColorStop(0, "rgba(254, 240, 138, 0.65)");
    lh.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = lh;
    ctx.beginPath();
    ctx.arc(lx, ly, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(lx - 4.5, ly - 5, 9, 12, 3);
    ctx.fill();
    ctx.stroke();
  }

  _drawNameplate(ctx) {
    ctx.save();
    ctx.font = '700 11px "Cinzel", Georgia, serif';
    const textW = ctx.measureText(this.name).width;
    const pw = Math.max(84, textW + 22);
    const ph = 20;
    const py = -50;

    ctx.fillStyle = "#2c1a0e";
    ctx.strokeStyle = "#f0c975";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, py, pw, ph, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.name, 0, py + ph * 0.5 + 0.5);
    ctx.restore();
  }

  _drawTradeBubble(ctx) {
    const floatY = Math.sin(this.time * 2.4 + this.x * 0.03) * 3.2;
    const by = -126 + floatY;
    const bw = 110;
    const bh = 42;

    ctx.save();
    ctx.translate(0, by);

    // Bubble shadow + dark parchment body
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(26, 15, 24, 0.92)";
    ctx.strokeStyle = this.playerNear ? "#ffd166" : "#b9893d";
    ctx.lineWidth = this.playerNear ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Speech pointer tail
    ctx.fillStyle = "rgba(26, 15, 24, 0.92)";
    ctx.beginPath();
    ctx.moveTo(-7, bh * 0.5 - 1);
    ctx.lineTo(0, bh * 0.5 + 8);
    ctx.lineTo(7, bh * 0.5 - 1);
    ctx.closePath();
    ctx.fill();

    // Input & Output badges (uses global drawItemBadge from js/items.js when loaded)
    if (typeof window.drawItemBadge === "function") {
      window.drawItemBadge(ctx, this.inputItem, -28, 0, 14, {
        time: this.time,
        pulse: false,
        count: this.inputCount > 1 ? this.inputCount : null,
      });
      window.drawItemBadge(ctx, this.outputItem, 28, 0, 14, {
        time: this.time,
        pulse: this.playerNear,
        count: this.outputCount > 1 ? this.outputCount : null,
      });
    } else {
      ctx.fillStyle = "#f5e6c8";
      ctx.font = '700 10px "Nunito", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.inputItem, -28, 0);
      ctx.fillText(this.outputItem, 28, 0);
    }

    // Center trade arrow
    ctx.fillStyle = "#ffd166";
    ctx.font = '900 15px "Nunito", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("➜", 0, 0.5);

    ctx.restore();
  }

  _drawInteractPrompt(ctx) {
    const bob = Math.sin(this.time * 6) * 2;
    ctx.save();
    ctx.globalAlpha = this.hoverPulse;
    ctx.translate(0, 42 + bob);

    ctx.fillStyle = "#1a0f08";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-42, -13, 84, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffd166";
    ctx.font = '800 11px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("[E] TRADE", 0, -1);
    ctx.restore();
  }
}

class LivingNPC {
  /**
   * @param {object} config
   * @param {string} config.name
   * @param {Array<{x:number,y:number,pause?:number}>} config.waypoints
   * @param {number} [config.speed=62]
   * @param {string} [config.cloakColor="#6366f1"]
   * @param {string} [config.hairColor="#fde68a"]
   * @param {string[]} [config.tips] - Short market tips spoken when pausing/interacting
   * @param {string|null} [config.giftItem=null] - Optional item ID gifted once
   */
  constructor(config = {}) {
    this.name = config.name || "Traveler";
    this.waypoints =
      config.waypoints && config.waypoints.length > 0
        ? config.waypoints
        : [{ x: 480, y: 480, pause: 2.5 }];
    this.waypointIndex = 0;

    this.x = this.waypoints[0].x;
    this.y = this.waypoints[0].y;
    this.speed = config.speed ?? 62;
    this.cloakColor = config.cloakColor || "#6366f1";
    this.hairColor = config.hairColor || "#fde68a";

    this.tips = config.tips || [
      "Trade herbs early while the market is calm!",
      "Watch the glowing rune circle when barriers shift.",
      "Goblins love glowing items near dusk.",
    ];
    this.giftItem = config.giftItem || null;
    this.giftGiven = false;

    this.state = "browsing"; // "walking" | "browsing"
    this.pauseTimer = 1.2 + Math.random() * 1.5;
    this.facing = 1;
    this.time = Math.random() * 10;

    this.speechText = null;
    this.speechTimer = 0;
  }

  /** Trigger a tip or gift from this NPC. Returns gift item ID if given. */
  interact() {
    if (this.giftItem && !this.giftGiven) {
      this.giftGiven = true;
      const item = window.getItem ? window.getItem(this.giftItem) : null;
      const label = item ? item.name : this.giftItem;
      this.say(`Take this ${label}!`, 3.4);
      return this.giftItem;
    }
    const tip = this.tips[Math.floor(Math.random() * this.tips.length)];
    this.say(tip, 3.6);
    return null;
  }

  say(text, duration = 3.2) {
    this.speechText = text;
    this.speechTimer = duration;
  }

  update(dt) {
    const d = Math.min(0.05, Math.max(0, dt || 0));
    this.time += d;

    if (this.speechTimer > 0) {
      this.speechTimer = Math.max(0, this.speechTimer - d);
      if (this.speechTimer === 0) this.speechText = null;
    }

    if (this.state === "browsing") {
      this.pauseTimer -= d;
      // Gently turn head while browsing
      if (Math.random() < d * 0.45) this.facing *= -1;
      if (this.pauseTimer <= 0) {
        this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
        this.state = "walking";
        // Occasionally murmur a tip when pausing or departing
        if (!this.speechText && Math.random() < 0.25) {
          const tip = this.tips[Math.floor(Math.random() * this.tips.length)];
          this.say(tip, 2.8);
        }
      }
      return;
    }

    // Walking toward current waypoint
    const target = this.waypoints[this.waypointIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 4) {
      this.x = target.x;
      this.y = target.y;
      this.state = "browsing";
      this.pauseTimer = target.pause ?? 2.0 + Math.random() * 2.0;
    } else {
      const step = this.speed * d;
      this.x += (dx / dist) * Math.min(step, dist);
      this.y += (dy / dist) * Math.min(step, dist);
      if (Math.abs(dx) > 1) this.facing = dx >= 0 ? 1 : -1;
    }
  }

  draw(ctx) {
    const isWalking = this.state === "walking";
    const walkBob = isWalking ? Math.abs(Math.sin(this.time * 9)) * 4.5 : Math.sin(this.time * 2.6) * 1.4;
    const legSwing = isWalking ? Math.sin(this.time * 9) * 4 : 0;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots / feet
    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.ellipse(-5 + legSwing * 0.5, -2, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5 - legSwing * 0.5, -2, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -walkBob);
    ctx.scale(this.facing, 1);

    // Flowing anime-fantasy cloak body with crisp dark ink outline & cel highlight
    const ink = "#140c18";
    ctx.fillStyle = this.cloakColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(13, -4);
    ctx.quadraticCurveTo(0, 0, -13, -4);
    ctx.closePath();
    ctx.fill();
    // Cel rim highlight on forward cloak edge
    ctx.fillStyle = "rgba(255, 245, 220, 0.25)";
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(11, -5);
    ctx.lineTo(5, -3);
    ctx.lineTo(-1, -26);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(13, -4);
    ctx.quadraticCurveTo(0, 0, -13, -4);
    ctx.closePath();
    ctx.stroke();

    // Head with crisp ink outline
    ctx.fillStyle = "#fde2c6";
    ctx.beginPath();
    ctx.arc(0, -40, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / hood silhouette with anime shine band
    ctx.fillStyle = this.hairColor;
    ctx.beginPath();
    ctx.arc(-1, -42, 11, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(8, -36);
    ctx.quadraticCurveTo(0, -40, -10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(2, -47, 4.5, 1.8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eye
    ctx.fillStyle = "#1e1b4b";
    ctx.beginPath();
    ctx.ellipse(4.5, -39, 1.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(5, -40, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Gift sparkle indicator if NPC still holds a gift
    if (this.giftItem && !this.giftGiven) {
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 6);
      ctx.fillStyle = `rgba(255, 209, 102, ${pulse.toFixed(2)})`;
      ctx.font = '900 13px "Nunito", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("✦", 12, -52);
    }

    ctx.restore();

    // Optional speech bubble tip/gift message
    if (this.speechText) {
      this._drawSpeechBubble(ctx, this.speechText);
    }

    ctx.restore();
  }

  _drawSpeechBubble(ctx, text) {
    ctx.save();
    ctx.font = '600 11px "Nunito", "Segoe UI", sans-serif';
    const maxW = 190;
    const textW = Math.min(maxW, ctx.measureText(text).width);
    const padX = 10;
    const bw = textW + padX * 2;
    const bh = 26;
    const by = -76;

    ctx.fillStyle = "rgba(24, 16, 26, 0.9)";
    ctx.strokeStyle = "#f0c975";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, by - bh * 0.5, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f5e6c8";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const clipped = text.length > 34 ? `${text.slice(0, 32)}…` : text;
    ctx.fillText(clipped, 0, by + 0.5);
    ctx.restore();
  }
}

window.MerchantStall = MerchantStall;
window.LivingNPC = LivingNPC;
