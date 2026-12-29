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

    // Auto-assign distinct goblin merchant role or grand Elder Shrine pagoda
    const lowerName = `${this.id} ${this.name} ${this.outputItem}`.toLowerCase();
    if (config.role) {
      this.role = config.role;
    } else if (this.outputItem === "amulet" || lowerName.includes("vault") || lowerName.includes("shrine") || lowerName.includes("elder")) {
      this.role = "elder";
    } else if (lowerName.includes("tinker") || lowerName.includes("gear") || lowerName.includes("cog") || lowerName.includes("key")) {
      this.role = "tinker";
    } else if (lowerName.includes("alch") || lowerName.includes("brew") || lowerName.includes("flask") || lowerName.includes("potion")) {
      this.role = "alchemist";
    } else {
      this.role = "mystic";
    }
    this.isShrine = this.role === "elder";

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
    const pool = ctx.createRadialGradient(0, 22, 12, 0, 22, this.width * 0.98);
    pool.addColorStop(0, this.isShrine ? "rgba(253, 224, 71, 0.34)" : "rgba(255, 214, 112, 0.26)");
    pool.addColorStop(0.55, "rgba(251, 146, 60, 0.09)");
    pool.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(0, 22, this.width * 0.98, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1b. Crisp contact ground shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.52)";
    ctx.beginPath();
    ctx.ellipse(0, 28, this.width * 0.64, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1c. Larger wooden plank deck under every stall
    this._drawPlankDeck(ctx, ink);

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

    // 4. Timber support posts & crystal display pedestals
    const halfW = this.width * 0.5;
    if (this.isShrine) {
      this._drawElderShrinePagoda(ctx, halfW, ink);
    } else {
      ctx.fillStyle = "#4d2c19";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-halfW + 8, -76, 9, 98);
      ctx.strokeRect(-halfW + 8, -76, 9, 98);
      ctx.fillRect(halfW - 17, -76, 9, 98);
      ctx.strokeRect(halfW - 17, -76, 9, 98);

      // 5. Merchant keeper behind counter (distinct role animations)
      this._drawKeeper(ctx);

      // 6. Wooden counter body
      this._drawCounter(ctx, halfW);

      // 6b. Corner lantern & crystal display pedestals
      this._drawPedestals(ctx, halfW, ink);

      // 7. Striped awning with scalloped trim
      this._drawAwning(ctx, halfW);
    }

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

  _drawPlankDeck(ctx, ink) {
    const dw = this.width + 38;
    const dh = 46;
    const dx = -dw * 0.5;
    const dy = -4;

    ctx.save();
    // Deck side thickness
    ctx.fillStyle = "#2e1b0f";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(dx, dy + 6, dw, dh, 6);
    ctx.fill();
    ctx.stroke();

    // Top deck surface
    ctx.fillStyle = "#6e472a";
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh - 6, 6);
    ctx.fill();
    ctx.stroke();

    // Individual plank seam grooves
    ctx.strokeStyle = "rgba(20, 12, 24, 0.55)";
    ctx.lineWidth = 1.6;
    const plankCount = 4;
    for (let i = 1; i < plankCount; i++) {
      const py = dy + ((dh - 6) * i) / plankCount;
      ctx.beginPath();
      ctx.moveTo(dx + 4, py);
      ctx.lineTo(dx + dw - 4, py);
      ctx.stroke();
    }

    // Subtle warm cel edge highlight along front plank
    ctx.fillStyle = "rgba(254, 240, 180, 0.18)";
    ctx.fillRect(dx + 6, dy + 2, dw - 12, 4);
    ctx.restore();
  }

  _drawPedestals(ctx, halfW, ink) {
    const pulse = 0.78 + 0.22 * Math.sin(this.time * 4.2 + this.x * 0.02);
    [-halfW - 10, halfW + 10].forEach((px, idx) => {
      const py = 12;
      ctx.save();
      ctx.translate(px, py);

      // Stone pedestal column
      ctx.fillStyle = "#524a61";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-10, -22, 20, 26, 3);
      ctx.fill();
      ctx.stroke();

      // Pedestal cap
      ctx.fillStyle = "#7c728a";
      ctx.beginPath();
      ctx.roundRect(-12, -26, 24, 7, 2);
      ctx.fill();
      ctx.stroke();

      // Glowing display crystal floating above pedestal
      const cy = -36 + Math.sin(this.time * 3 + idx * 1.8) * 2.5;
      const col = idx === 0 ? "#38bdf8" : "#c084fc";
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10 * pulse;
      ctx.beginPath();
      ctx.moveTo(0, cy - 9);
      ctx.lineTo(6.5, cy);
      ctx.lineTo(0, cy + 8);
      ctx.lineTo(-6.5, cy);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Specular glint
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1.8, cy - 2.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  _drawElderShrinePagoda(ctx, halfW, ink) {
    const pulse = 0.8 + 0.2 * Math.sin(this.time * 3.8);

    // Inner shrine backdrop
    ctx.fillStyle = "#2b1330";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-halfW + 6, -98, this.width - 12, 118, 6);
    ctx.fill();
    ctx.stroke();

    // Rich crimson velvet curtains framing both sides
    [-1, 1].forEach((side) => {
      ctx.fillStyle = "#9f1239";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const ox = side * (halfW - 10);
      ctx.moveTo(ox, -96);
      ctx.lineTo(side * 22, -96);
      ctx.quadraticCurveTo(side * 34, -46, side * 14, 18);
      ctx.lineTo(ox, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold curtain tie-back tassel
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.roundRect(side * (halfW - 22) - 4, -36, 12, 7, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Floating Astral Amulet centerpiece inside the pagoda
    const amY = -50 + Math.sin(this.time * 2.6) * 4;
    if (typeof window.drawItemIcon === "function") {
      ctx.save();
      ctx.translate(0, amY);
      ctx.shadowColor = "#2dd4bf";
      ctx.shadowBlur = 16 * pulse;
      window.drawItemIcon(ctx, "amulet", 22);
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Golden down-arrow bobbing above the shrine
    const arrowY = -146 + Math.sin(this.time * 5.2) * 5;
    ctx.save();
    ctx.translate(0, arrowY);
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "rgba(253, 224, 71, 0.8)";
    ctx.shadowBlur = 10 * pulse;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(-11, -2);
    ctx.lineTo(-5, -2);
    ctx.lineTo(-5, -13);
    ctx.lineTo(5, -13);
    ctx.lineTo(5, -2);
    ctx.lineTo(11, -2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();

    // Ornate padlock at the lower altar center
    ctx.save();
    ctx.translate(0, -14);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(0, -10, 7, Math.PI, 0);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fde047";
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 16, 4);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Two-tiered curved pagoda roof
    this._drawPagodaTier(ctx, halfW + 18, -98, 26, "#4c1d3d", ink);
    this._drawPagodaTier(ctx, halfW - 16, -120, 22, "#6b2149", ink);

    // Side pedestals & counter
    this._drawCounter(ctx, halfW);
    this._drawPedestals(ctx, halfW, ink);
  }

  _drawPagodaTier(ctx, spanW, baseY, height, color, ink) {
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-spanW - 10, baseY + 6);
    ctx.quadraticCurveTo(-spanW * 0.45, baseY - height * 0.25, 0, baseY - height);
    ctx.quadraticCurveTo(spanW * 0.45, baseY - height * 0.25, spanW + 10, baseY + 6);
    ctx.quadraticCurveTo(0, baseY - 2, -spanW - 10, baseY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold ridge trim
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-spanW + 2, baseY + 2);
    ctx.quadraticCurveTo(0, baseY - height * 0.65, spanW - 2, baseY + 2);
    ctx.stroke();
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

    // Distinct goblin merchant role headgear & animations
    if (this.role === "mystic") {
      // Ornate Mystic Turban with bobbing jeweled feather
      ctx.fillStyle = "#6d28d9";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -21, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a78bfa";
      ctx.beginPath();
      ctx.ellipse(-4, -24, 9, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Feather & jewel clasp
      const sway = Math.sin(this.time * 4) * 3;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.quadraticCurveTo(6 + sway, -38, 12 + sway, -42);
      ctx.quadraticCurveTo(2 + sway * 0.4, -34, -2, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, -22, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (this.role === "tinker") {
      // Brass Tinker Goggles perched on forehead
      ctx.fillStyle = "#4d2c19";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -14, 15.5, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      [-6.5, 6.5].forEach((gx) => {
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.arc(gx, -18, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(gx, -18, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(gx - 1.2, -19.2, 1.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Classic pointed merchant hat (Alchemist + animated magnifying glass)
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

      if (this.role === "alchemist") {
        // Animated magnifying glass examining brews
        const mx = 20 + Math.sin(this.time * 3.2) * 3;
        const my = -4 + Math.cos(this.time * 2.5) * 3;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(mx + 5, my + 6);
        ctx.lineTo(mx + 12, my + 14);
        ctx.stroke();
        ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(mx, my, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(mx - 2.5, my - 2.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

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

class CollectibleLeaf {
  /**
   * Glowing Moonleaf Herb bush that players can harvest for +1 herb, +50 score,
   * and +15 gold, with a visible radial regrow cooldown.
   */
  constructor(config = {}) {
    this.id = config.id || `leaf_${Math.random().toString(36).slice(2, 7)}`;
    this.x = config.x ?? 300;
    this.y = config.y ?? 520;
    this.interactRadius = config.interactRadius ?? 74;
    this.regrowDuration = config.regrowDuration ?? 8.0;
    this.cooldown = 0; // 0 = ready to harvest
    this.time = Math.random() * 6;
    this.playerNear = false;
    this.hoverPulse = 0;
  }

  get isReady() {
    return this.cooldown <= 0;
  }

  isPlayerNear(px, py) {
    return Math.hypot(px - this.x, py - this.y) <= this.interactRadius;
  }

  /** Attempt to harvest the bush. Returns reward object or null if regrowing. */
  harvest() {
    if (!this.isReady) return null;
    this.cooldown = this.regrowDuration;
    return { item: "herb", count: 1, score: 50, gold: 15 };
  }

  update(dt, playerPos = null) {
    const d = Math.min(0.05, Math.max(0, dt || 0));
    this.time += d;

    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - d);
    }

    if (playerPos) {
      this.playerNear = this.isPlayerNear(playerPos.x, playerPos.y);
    }
    const target = this.playerNear && this.isReady ? 1 : 0;
    this.hoverPulse += (target - this.hoverPulse) * Math.min(1, d * 10);
  }

  draw(ctx) {
    const ink = "#140c18";
    const regrowProgress = this.isReady
      ? 1
      : Math.max(0, Math.min(1, 1 - this.cooldown / this.regrowDuration));
    const sway = Math.sin(this.time * 2.8 + this.x * 0.04) * 2.2;
    const pulse = 0.72 + 0.28 * Math.sin(this.time * 4.2 + this.x * 0.03);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Ground shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing emerald aura when ready
    if (this.isReady) {
      const aura = ctx.createRadialGradient(0, -10, 4, 0, -10, 38);
      aura.addColorStop(0, `rgba(74, 222, 128, ${(0.42 * pulse).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -10, 38, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bush base leaves (dark ink outline + cel-shaded green)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    const bushScale = 0.52 + 0.48 * regrowProgress;
    ctx.save();
    ctx.scale(bushScale, bushScale);

    ctx.fillStyle = this.isReady ? "#15803d" : "#1f4d35";
    ctx.beginPath();
    ctx.arc(-11, -5, 11, 0, Math.PI * 2);
    ctx.arc(11, -5, 11, 0, Math.PI * 2);
    ctx.arc(0, -12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cel highlight crown
    ctx.fillStyle = this.isReady ? "#4ade80" : "#3a7d56";
    ctx.beginPath();
    ctx.ellipse(-4, -15, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Moonleaf herb icon on top when ready
    if (this.isReady && typeof window.drawItemIcon === "function") {
      ctx.save();
      ctx.translate(sway * 0.4, -22 + Math.sin(this.time * 3.5) * 2.5);
      window.drawItemIcon(ctx, "herb", 13);
      ctx.restore();
    }

    ctx.restore();

    // Visible regrow cooldown ring when harvested
    if (!this.isReady) {
      const r = 18;
      ctx.strokeStyle = "rgba(20, 12, 24, 0.85)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -10, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -10, r, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * regrowProgress);
      ctx.stroke();

      ctx.font = '800 10px "Nunito", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fef3c7";
      ctx.fillText(`${Math.ceil(this.cooldown)}s`, 0, -10);
    }

    // [E] GATHER prompt when player is nearby and ready
    if (this.hoverPulse > 0.08 && this.isReady) {
      ctx.save();
      ctx.globalAlpha = this.hoverPulse;
      ctx.translate(0, 22 + Math.sin(this.time * 6) * 2);
      ctx.fillStyle = ink;
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-42, -11, 84, 20, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#bbf7d0";
      ctx.font = '800 10px "Cinzel", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("[E] GATHER", 0, -1);
      ctx.restore();
    }

    ctx.restore();
  }
}

class GoblinPickpocket {
  /**
   * Patrolling red-cloaked Goblin Pickpocket hazard (Levels 5–7).
   * Steals 120 score on contact with a short cooldown.
   */
  constructor(config = {}) {
    this.id = config.id || `pp_${Math.random().toString(36).slice(2, 7)}`;
    this.waypoints =
      config.waypoints && config.waypoints.length > 0
        ? config.waypoints
        : [
            { x: 340, y: 565 },
            { x: 940, y: 565 },
          ];
    this.wpIndex = 0;
    this.x = this.waypoints[0].x;
    this.y = this.waypoints[0].y;
    this.speed = config.speed ?? 116;
    this.radius = config.radius ?? 22;
    this.stealAmount = config.stealAmount ?? 120;
    this.cooldown = 0;
    this.facing = 1;
    this.time = Math.random() * 6;
  }

  update(dt) {
    const d = Math.min(0.05, Math.max(0, dt || 0));
    this.time += d;
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - d);

    const target = this.waypoints[this.wpIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
    } else {
      const step = this.speed * d;
      this.x += (dx / dist) * Math.min(step, dist);
      this.y += (dy / dist) * Math.min(step, dist);
      if (Math.abs(dx) > 1) this.facing = dx >= 0 ? 1 : -1;
    }
  }

  trySteal(player) {
    if (this.cooldown > 0) return 0;
    const d = Math.hypot(player.x - this.x, player.y - this.y);
    if (d <= this.radius + (player.radius || 18)) {
      this.cooldown = 2.4;
      return this.stealAmount;
    }
    return 0;
  }

  draw(ctx) {
    const ink = "#140c18";
    const bob = Math.abs(Math.sin(this.time * 12)) * 4;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Warning shadow ring
    ctx.fillStyle = "rgba(225, 29, 72, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);
    ctx.scale(this.facing, 1);

    // Red-cloaked sneaky goblin body
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(15, -3);
    ctx.quadraticCurveTo(0, 2, -15, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.moveTo(-10, -38);
    ctx.lineTo(-22, -45);
    ctx.lineTo(-9, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, -38);
    ctx.lineTo(22, -45);
    ctx.lineTo(9, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(0, -38, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hood peak
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.arc(0, -40, 11.6, Math.PI * 0.9, Math.PI * 2.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing mischievous amber eye
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(4.5, -37.5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Exclamation danger icon when active
    if (this.cooldown <= 0) {
      ctx.scale(this.facing, 1);
      ctx.fillStyle = "#fb7185";
      ctx.font = '900 13px "Cinzel", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText("!", 0, -56);
    }

    ctx.restore();
  }
}

window.MerchantStall = MerchantStall;
window.LivingNPC = LivingNPC;
window.CollectibleLeaf = CollectibleLeaf;
window.GoblinPickpocket = GoblinPickpocket;
