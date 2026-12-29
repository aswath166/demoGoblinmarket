/**
 * Goblin Market — Browse-Only Anime Street Shops (js/shops.js)
 * Renders two big, visible cel-shaded street shops with crisp `#140c18` ink
 * outlines, stocked produce baskets, warm golden lantern pools, and animated
 * shopkeepers:
 * - Left:  "Fresh Greens & Veggies"
 * - Right: "Orchard Fruits & Gems"
 * Both are browse-only on interaction and remind players that actual trading
 * happens only at the artifact stalls.
 */

class StreetShop {
  constructor(config = {}) {
    this.id = config.id || "street_shop";
    this.name = config.name || "Street Shop";
    this.theme = config.theme || "veggies"; // "veggies" | "fruits"
    this.x = config.x ?? 180;
    this.y = config.y ?? 480;
    this.width = config.width ?? 210;
    this.height = config.height ?? 138;
    this.interactRadius = config.interactRadius ?? 128;

    this.awningA = config.awningA || (this.theme === "veggies" ? "#15803d" : "#be123c");
    this.awningB = config.awningB || "#fef3c7";
    this.keeperHair = config.keeperHair || (this.theme === "veggies" ? "#f59e0b" : "#a855f7");
    this.keeperApron = config.keeperApron || (this.theme === "veggies" ? "#22c55e" : "#f43f5e");
    this.keeperShirt = config.keeperShirt || "#fffbeb";

    this.lines =
      config.lines ||
      (this.theme === "veggies"
        ? [
            "Just browsing? Real trades happen at the artifact stalls!",
            "Crisp market greens for show—visit the artifact stalls to trade!",
            "Freshly picked! Remember, only artifact stalls accept trades.",
          ]
        : [
            "Sparkling gems & sweet fruit—head to the artifact stalls to trade!",
            "Window shopping is free! Trading happens only at artifact stalls.",
            "Ripe orchard picks! Make your deals at the artifact stalls.",
          ]);

    this.time = Math.random() * 6;
    this.playerNear = false;
    this.hoverPulse = 0;
    this.speechText = null;
    this.speechTimer = 0;
    this.lineIndex = 0;
    this.waveTimer = 0;
  }

  isPlayerNear(px, py) {
    return Math.hypot(px - this.x, py - (this.y + 18)) <= this.interactRadius;
  }

  interact() {
    const line = this.lines[this.lineIndex % this.lines.length];
    this.lineIndex += 1;
    this.speechText = line;
    this.speechTimer = 4.2;
    this.waveTimer = 1.8;
    return line;
  }

  update(dt, playerPos = null) {
    const d = Math.min(0.05, Math.max(0, dt || 0));
    this.time += d;

    if (playerPos) {
      this.playerNear = this.isPlayerNear(playerPos.x, playerPos.y);
    }

    const targetHover = this.playerNear ? 1 : 0;
    this.hoverPulse += (targetHover - this.hoverPulse) * Math.min(1, d * 9);

    if (this.speechTimer > 0) {
      this.speechTimer = Math.max(0, this.speechTimer - d);
      if (this.speechTimer === 0) this.speechText = null;
    }
    if (this.waveTimer > 0) {
      this.waveTimer = Math.max(0, this.waveTimer - d);
    }
  }

  draw(ctx) {
    const ink = "#140c18";
    const hw = this.width * 0.5;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 1. Warm golden lantern light pool onto cobblestones
    const pool = ctx.createRadialGradient(0, 24, 18, 0, 24, this.width * 0.88);
    pool.addColorStop(0, "rgba(255, 214, 112, 0.28)");
    pool.addColorStop(0.55, "rgba(251, 146, 60, 0.1)");
    pool.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(0, 24, this.width * 0.88, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ground contact shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 28, hw + 12, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Browse ring when player is near
    if (this.hoverPulse > 0.04) {
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.55 * this.hoverPulse).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 20, hw + 14, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Back wooden wall & warm interior alcove
    ctx.fillStyle = "#3a2214";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-hw + 8, -104, this.width - 16, 116, 6);
    ctx.fill();
    ctx.stroke();

    // Subtle warm interior glow wash
    const interior = ctx.createLinearGradient(0, -100, 0, 4);
    interior.addColorStop(0, "rgba(255, 210, 120, 0.2)");
    interior.addColorStop(1, "rgba(20, 12, 24, 0.35)");
    ctx.fillStyle = interior;
    ctx.fillRect(-hw + 14, -98, this.width - 28, 102);

    // 3. Timber side support posts
    ctx.fillStyle = "#5c361e";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.fillRect(-hw + 6, -106, 12, 134);
    ctx.strokeRect(-hw + 6, -106, 12, 134);
    ctx.fillRect(hw - 18, -106, 12, 134);
    ctx.strokeRect(hw - 18, -106, 12, 134);

    // 4. Animated anime shopkeeper behind the counter
    this._drawShopkeeper(ctx, ink);

    // 5. Large wooden counter body
    this._drawCounter(ctx, hw, ink);

    // 6. Stocked produce baskets & displays along the counter front
    this._drawProduceBaskets(ctx, ink);

    // 7. Big striped scalloped awning
    this._drawAwning(ctx, hw, ink);

    // 8. Carved wooden shop signboard
    this._drawSignboard(ctx, ink);

    // 9. [E] BROWSE prompt or speech bubble reminder
    if (this.speechText) {
      this._drawSpeechBubble(ctx, ink, this.speechText);
    } else if (this.hoverPulse > 0.08) {
      this._drawBrowsePrompt(ctx, ink);
    }

    ctx.restore();
  }

  _drawShopkeeper(ctx, ink) {
    const bob = Math.sin(this.time * 2.5 + this.x * 0.01) * 2.2;
    const isBlinking = Math.sin(this.time * 0.9) > 0.96;
    const waving = this.waveTimer > 0 || this.playerNear;
    const waveAngle = waving ? Math.sin(this.time * 10) * 0.35 - 0.55 : 0.25;

    ctx.save();
    ctx.translate(0, -34 + bob);

    // Waving arm behind/beside counter
    ctx.save();
    ctx.translate(18, -2);
    ctx.rotate(waveAngle);
    ctx.fillStyle = this.keeperShirt;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-4, -18, 8, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fde2c6";
    ctx.beginPath();
    ctx.arc(0, -20, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Torso / shirt + apron
    ctx.fillStyle = this.keeperShirt;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 12, 20, 19, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.keeperApron;
    ctx.beginPath();
    ctx.roundRect(-12, -2, 24, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#fde2c6";
    ctx.beginPath();
    ctx.arc(0, -14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Anime hair with cel highlight band
    ctx.fillStyle = this.keeperHair;
    ctx.beginPath();
    ctx.arc(0, -17, 14.8, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(14, -8);
    ctx.quadraticCurveTo(0, -18, -14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.beginPath();
    ctx.ellipse(-4, -24, 6, 2.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (blinking periodically)
    if (isBlinking) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -13);
      ctx.lineTo(-3, -13);
      ctx.moveTo(3, -13);
      ctx.lineTo(7, -13);
      ctx.stroke();
    } else {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(-5, -13, 2, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -13, 2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-4.4, -14, 0.85, 0, Math.PI * 2);
      ctx.arc(5.6, -14, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheeks + cheerful smile
    ctx.fillStyle = "rgba(244, 63, 94, 0.28)";
    ctx.beginPath();
    ctx.ellipse(-8.5, -10, 2.8, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(8.5, -10, 2.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -9, 3.8, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  _drawCounter(ctx, hw, ink) {
    // Front wooden panel
    ctx.fillStyle = "#6d4628";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-hw + 4, -10, this.width - 8, 38, 5);
    ctx.fill();

    // Hard lower cel shadow band
    ctx.fillStyle = "#3b2314";
    ctx.fillRect(-hw + 6, 12, this.width - 12, 15);
    ctx.beginPath();
    ctx.roundRect(-hw + 4, -10, this.width - 8, 38, 5);
    ctx.stroke();

    // Vertical plank lines
    ctx.strokeStyle = "rgba(20, 12, 24, 0.45)";
    ctx.lineWidth = 1.6;
    for (let px = -hw + 32; px < hw - 16; px += 28) {
      ctx.beginPath();
      ctx.moveTo(px, -8);
      ctx.lineTo(px, 26);
      ctx.stroke();
    }

    // Tabletop slab with cel highlight
    ctx.fillStyle = "#9c683c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-hw - 2, -18, this.width + 4, 12, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 232, 190, 0.28)";
    ctx.fillRect(-hw + 2, -16, this.width - 4, 3.8);
    ctx.beginPath();
    ctx.roundRect(-hw - 2, -18, this.width + 4, 12, 4);
    ctx.stroke();
  }

  _drawProduceBaskets(ctx, ink) {
    const drawBasket = (bx, by, itemsFn) => {
      ctx.save();
      ctx.translate(bx, by);
      // Woven basket body
      ctx.fillStyle = "#b47b3a";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-24, -4);
      ctx.lineTo(24, -4);
      ctx.lineTo(19, 14);
      ctx.lineTo(-19, 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#7c4e1d";
      ctx.fillRect(-19, 5, 38, 8);
      ctx.stroke();

      // Produce contents
      itemsFn();

      // Rim lip
      ctx.fillStyle = "#d49b54";
      ctx.beginPath();
      ctx.roundRect(-26, -7, 52, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    if (this.theme === "veggies") {
      // Left basket: crisp green cabbages & leafy greens
      drawBasket(-58, -14, () => {
        ctx.fillStyle = "#22c55e";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        [
          [-12, -9, 9],
          [0, -13, 10],
          [12, -9, 9],
        ].forEach(([cx, cy, cr]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#86efac";
          ctx.beginPath();
          ctx.arc(cx - 2.5, cy - 3, cr * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#22c55e";
        });
      });

      // Center basket: bright orange carrots
      drawBasket(0, -12, () => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        [-11, 0, 11].forEach((ox) => {
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.moveTo(ox - 5, -7);
          ctx.lineTo(ox + 5, -7);
          ctx.lineTo(ox + 1, -22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#4ade80";
          ctx.beginPath();
          ctx.arc(ox + 1, -23, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // Right basket: plump purple turnips
      drawBasket(58, -14, () => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        [-10, 2, 13].forEach((ox) => {
          ctx.fillStyle = "#a855f7";
          ctx.beginPath();
          ctx.arc(ox, -10, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef3c7";
          ctx.beginPath();
          ctx.arc(ox, -7, 4.5, 0, Math.PI);
          ctx.fill();
        });
      });
    } else {
      // Left basket: ruby orchard apples
      drawBasket(-58, -14, () => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        [
          [-12, -10, "#ef4444"],
          [0, -14, "#f43f5e"],
          [12, -10, "#ef4444"],
        ].forEach(([ax, ay, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(ax, ay, 8.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.6)";
          ctx.beginPath();
          ctx.arc(ax - 2.6, ay - 2.8, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // Center tray: shimmering sapphire & amethyst gems
      drawBasket(0, -12, () => {
        const pulse = 0.75 + 0.25 * Math.sin(this.time * 4.5);
        [
          [-11, -11, "#38bdf8"],
          [0, -15, "#c084fc"],
          [11, -11, "#fde047"],
        ].forEach(([gx, gy, col]) => {
          ctx.fillStyle = col;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.8;
          ctx.shadowColor = col;
          ctx.shadowBlur = 8 * pulse;
          ctx.beginPath();
          ctx.moveTo(gx, gy - 9);
          ctx.lineTo(gx + 7, gy);
          ctx.lineTo(gx, gy + 7);
          ctx.lineTo(gx - 7, gy);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.stroke();
        });
      });

      // Right basket: golden pears & citrus oranges
      drawBasket(58, -14, () => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        [
          [-11, -10, "#fbbf24"],
          [1, -13, "#facc15"],
          [12, -10, "#fb923c"],
        ].forEach(([fx, fy, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(fx, fy, 7.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.beginPath();
          ctx.arc(fx - 2.2, fy - 2.5, 2, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }
  }

  _drawAwning(ctx, hw, ink) {
    const sway = Math.sin(this.time * 1.8 + this.x * 0.01) * 1.5;
    const topY = -126;
    const botY = -88 + sway * 0.4;
    const stripes = 8;
    const awW = this.width + 20;
    const sw = awW / stripes;
    const startX = -awW * 0.5;

    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? this.awningA : this.awningB;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(startX + i * sw + 4, topY);
      ctx.lineTo(startX + (i + 1) * sw - 4 + (i === stripes - 1 ? 4 : 0), topY);
      ctx.lineTo(startX + (i + 1) * sw + sway, botY);
      ctx.lineTo(startX + i * sw + sway, botY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(startX + (i + 0.5) * sw + sway, botY, sw * 0.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.beginPath();
      ctx.moveTo(startX + i * sw + 5, topY + 2);
      ctx.lineTo(startX + (i + 1) * sw - 3, topY + 2);
      ctx.lineTo(startX + (i + 1) * sw - 1 + sway * 0.3, topY + 12);
      ctx.lineTo(startX + i * sw + 3 + sway * 0.3, topY + 12);
      ctx.closePath();
      ctx.fill();
    }

    // Hanging warm golden lanterns on both corners
    [-hw + 12, hw - 12].forEach((lx) => {
      const ly = botY + 18;
      const lh = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      lh.addColorStop(0, "rgba(254, 240, 138, 0.7)");
      lh.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lh;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(lx - 5, ly - 6, 10, 13, 3);
      ctx.fill();
      ctx.stroke();
    });
  }

  _drawSignboard(ctx, ink) {
    ctx.save();
    ctx.font = '800 11px "Cinzel", Georgia, serif';
    const textW = ctx.measureText(this.name).width;
    const pw = Math.max(138, textW + 24);
    const ph = 24;
    const py = -152;

    ctx.fillStyle = "#2c1a0e";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, py, pw, ph, 6);
    ctx.stroke();

    ctx.fillStyle = "#3f2414";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.name, 0, py + ph * 0.5 + 0.5);
    ctx.restore();
  }

  _drawBrowsePrompt(ctx, ink) {
    const bob = Math.sin(this.time * 5.5) * 2;
    ctx.save();
    ctx.globalAlpha = this.hoverPulse;
    ctx.translate(0, 44 + bob);

    ctx.fillStyle = ink;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-48, -13, 96, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.font = '800 11px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("[E] BROWSE", 0, -1);
    ctx.restore();
  }

  _drawSpeechBubble(ctx, ink, text) {
    ctx.save();
    ctx.font = '700 11.5px "Nunito", "Segoe UI", sans-serif';
    const textW = Math.min(260, ctx.measureText(text).width);
    const bw = Math.max(150, textW + 24);
    const bh = 30;
    const by = -182;

    ctx.fillStyle = "rgba(26, 16, 30, 0.96)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, by - bh * 0.5, bw, bh, 9);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    ctx.fillStyle = "rgba(26, 16, 30, 0.96)";
    ctx.beginPath();
    ctx.moveTo(-6, by + bh * 0.5 - 1);
    ctx.lineTo(0, by + bh * 0.5 + 8);
    ctx.lineTo(6, by + bh * 0.5 - 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, by + 0.5, bw - 16);
    ctx.restore();
  }
}

function createStreetShops(width = 1280, height = 720) {
  return [
    new StreetShop({
      id: "shop_greens",
      name: "Fresh Greens & Veggies",
      theme: "veggies",
      x: Math.round(width * 0.13),
      y: Math.round(height * 0.69),
      width: 210,
    }),
    new StreetShop({
      id: "shop_orchard",
      name: "Orchard Fruits & Gems",
      theme: "fruits",
      x: Math.round(width * 0.87),
      y: Math.round(height * 0.69),
      width: 210,
    }),
  ];
}

window.StreetShop = StreetShop;
window.createStreetShops = createStreetShops;
