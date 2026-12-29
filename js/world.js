/**
 * Goblin Market — 2.5D Living Market Plaza Renderer
 * Renders twilight fantasy sky, drifting aurora mist ribbons, cobblestone
 * plaza with mossy cracks, glowing central rune circle, bubbling green &
 * purple cauldrons, swaying string lights, flickering street lamps, and
 * floating fireflies.
 */

class MarketWorld {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Seeded pseudo-random generator for stable plaza layout
    let seed = 4219;
    this._rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    this.horizonY = height * 0.36;
    this.centerX = width * 0.5;
    this.runeY = height * 0.68;

    this.stars = this._createStars(95);
    this.auroraRibbons = this._createAuroraRibbons();
    this.cobbles = this._createCobblestones();
    this.mossCracks = this._createMossCracks();
    this.fireflies = this._createFireflies(42);
    this.cauldrons = [
      {
        x: width * 0.21,
        y: height * 0.64,
        scale: 1.0,
        color: "#4ade80",
        darkColor: "#14532d",
        glow: "rgba(74, 222, 128, 0.55)",
        bubbles: this._createBubbles(12),
      },
      {
        x: width * 0.79,
        y: height * 0.66,
        scale: 1.05,
        color: "#c084fc",
        darkColor: "#3b0764",
        glow: "rgba(192, 132, 252, 0.58)",
        bubbles: this._createBubbles(12),
      },
    ];
    this.lamps = [
      { x: width * 0.13, y: height * 0.54, scale: 0.92, phase: 0.2 },
      { x: width * 0.87, y: height * 0.54, scale: 0.92, phase: 2.1 },
      { x: width * 0.06, y: height * 0.78, scale: 1.18, phase: 4.0 },
      { x: width * 0.94, y: height * 0.78, scale: 1.18, phase: 1.4 },
    ];
    this.stringLines = [
      { x1: -20, y1: height * 0.22, x2: width + 20, y2: height * 0.25, sag: 78, count: 14, phase: 0 },
      { x1: width * 0.04, y1: height * 0.34, x2: width * 0.96, y2: height * 0.33, sag: 52, count: 12, phase: 1.7 },
    ];
  }

  resize(width, height) {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.horizonY = height * 0.36;
    this.centerX = width * 0.5;
    this.runeY = height * 0.68;

    this.stars = this._createStars(95);
    this.cobbles = this._createCobblestones();
    this.mossCracks = this._createMossCracks();
    this.cauldrons[0].x = width * 0.21;
    this.cauldrons[0].y = height * 0.64;
    this.cauldrons[1].x = width * 0.79;
    this.cauldrons[1].y = height * 0.66;
    this.lamps[0].x = width * 0.13;
    this.lamps[0].y = height * 0.54;
    this.lamps[1].x = width * 0.87;
    this.lamps[1].y = height * 0.54;
    this.lamps[2].x = width * 0.06;
    this.lamps[2].y = height * 0.78;
    this.lamps[3].x = width * 0.94;
    this.lamps[3].y = height * 0.78;
    this.stringLines[0].x2 = width + 20;
    this.stringLines[0].y1 = height * 0.22;
    this.stringLines[0].y2 = height * 0.25;
    this.stringLines[1].x1 = width * 0.04;
    this.stringLines[1].y1 = height * 0.34;
    this.stringLines[1].x2 = width * 0.96;
    this.stringLines[1].y2 = height * 0.33;
  }

  _createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: this._rand() * this.width,
        y: this._rand() * this.horizonY * 0.92,
        r: 0.7 + this._rand() * 1.9,
        phase: this._rand() * Math.PI * 2,
        speed: 0.8 + this._rand() * 2.2,
      });
    }
    return stars;
  }

  _createAuroraRibbons() {
    return [
      { yRatio: 0.14, amp: 24, freq: 0.0045, speed: 0.35, color: "rgba(74, 222, 128, 0.16)", thickness: 58 },
      { yRatio: 0.2, amp: 30, freq: 0.0036, speed: -0.26, color: "rgba(167, 139, 250, 0.15)", thickness: 68 },
      { yRatio: 0.26, amp: 18, freq: 0.0054, speed: 0.42, color: "rgba(45, 212, 191, 0.12)", thickness: 44 },
    ];
  }

  _createCobblestones() {
    const stones = [];
    const rows = 15;
    for (let r = 0; r < rows; r++) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      // Non-linear vertical projection for 2.5D perspective
      const y = this.horizonY + Math.pow(t0, 1.38) * (this.height - this.horizonY);
      const yNext = this.horizonY + Math.pow(t1, 1.38) * (this.height - this.horizonY);
      const rowH = Math.max(8, yNext - y);
      const depthScale = 0.42 + t0 * 0.95;
      const stoneW = 58 * depthScale;
      const cols = Math.ceil(this.width / stoneW) + 2;
      const offset = (r % 2) * (stoneW * 0.5);

      for (let c = -1; c < cols; c++) {
        const w = stoneW * (0.86 + this._rand() * 0.14);
        const h = rowH * (0.82 + this._rand() * 0.12);
        const x = c * stoneW + offset + (this._rand() - 0.5) * 4;
        const shade = Math.floor(34 + this._rand() * 24 + t0 * 14);
        const moss = this._rand() < 0.19;
        stones.push({
          x,
          y,
          w,
          h,
          shade,
          tint: this._rand() < 0.45 ? 1 : 0, // subtle purple/warm variance
          moss,
        });
      }
    }
    return stones;
  }

  _createMossCracks() {
    const cracks = [];
    for (let i = 0; i < 24; i++) {
      const t = 0.12 + this._rand() * 0.84;
      const y = this.horizonY + Math.pow(t, 1.35) * (this.height - this.horizonY);
      const x = this._rand() * this.width;
      const segments = 3 + Math.floor(this._rand() * 3);
      const pts = [{ x: 0, y: 0 }];
      let cx = 0;
      let cy = 0;
      for (let s = 0; s < segments; s++) {
        cx += (this._rand() - 0.5) * (36 + t * 30);
        cy += (this._rand() - 0.35) * (14 + t * 14);
        pts.push({ x: cx, y: cy });
      }
      cracks.push({ x, y, pts, glow: this._rand() < 0.45, scale: 0.55 + t * 0.65 });
    }
    return cracks;
  }

  _createFireflies(count) {
    const flies = [];
    for (let i = 0; i < count; i++) {
      const isPurple = this._rand() < 0.25;
      flies.push({
        x: this._rand() * this.width,
        y: this.height * 0.16 + this._rand() * (this.height * 0.78),
        vx: (this._rand() - 0.5) * 20,
        vy: (this._rand() - 0.5) * 14,
        r: 1.6 + this._rand() * 2.2,
        phase: this._rand() * Math.PI * 2,
        speed: 1.6 + this._rand() * 2.4,
        color: isPurple ? "216, 180, 254" : "254, 240, 138",
      });
    }
    return flies;
  }

  _createBubbles(count) {
    const bubbles = [];
    for (let i = 0; i < count; i++) {
      bubbles.push({
        ox: (this._rand() - 0.5) * 44,
        progress: this._rand(),
        speed: 0.32 + this._rand() * 0.45,
        r: 3 + this._rand() * 5.5,
        wobble: this._rand() * Math.PI * 2,
      });
    }
    return bubbles;
  }

  update(dt) {
    const clampedDt = Math.min(0.05, Math.max(0, dt || 0));
    this.time += clampedDt;

    // Update floating fireflies
    for (const f of this.fireflies) {
      f.x += (f.vx + Math.sin(this.time * 0.9 + f.phase) * 12) * clampedDt;
      f.y += (f.vy + Math.cos(this.time * 1.1 + f.phase) * 8) * clampedDt;

      if (f.x < -12) f.x = this.width + 12;
      if (f.x > this.width + 12) f.x = -12;
      if (f.y < this.height * 0.08) f.y = this.height * 0.92;
      if (f.y > this.height * 0.96) f.y = this.height * 0.14;
    }

    // Update cauldron bubbles
    for (const c of this.cauldrons) {
      for (const b of c.bubbles) {
        b.progress += b.speed * clampedDt;
        if (b.progress >= 1) {
          b.progress = 0;
          b.ox = (this._rand() - 0.5) * 44;
          b.r = 3 + this._rand() * 5.5;
        }
      }
    }
  }

  draw(ctx, width, height) {
    if (width && height) {
      this.resize(width, height);
    }

    ctx.save();
    this._drawTwilightSky(ctx);
    this._drawAuroraMist(ctx);
    this._drawDistantSilhouettes(ctx);
    this._drawCobblestonePlaza(ctx);
    this._drawMossCracks(ctx);
    this._drawRuneCircle(ctx);
    this._drawCauldrons(ctx);
    this._drawStreetLamps(ctx);
    this._drawStringLights(ctx);
    this._drawFireflies(ctx);
    ctx.restore();
  }

  _drawTwilightSky(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, this.horizonY + 24);
    sky.addColorStop(0, "#0b0718");
    sky.addColorStop(0.38, "#1c1233");
    sky.addColorStop(0.72, "#391e47");
    sky.addColorStop(1, "#5c2e48");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.horizonY + 24);

    // Twinkling stars
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase);
      ctx.fillStyle = `rgba(255, 245, 220, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent twilight moon
    const mx = this.width * 0.78;
    const my = this.height * 0.14;
    const moonHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 110);
    moonHalo.addColorStop(0, "rgba(255, 232, 180, 0.42)");
    moonHalo.addColorStop(0.45, "rgba(192, 132, 252, 0.14)");
    moonHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.arc(mx, my, 26, 0, Math.PI * 2);
    ctx.fill();

    // Soft crescent cutout
    ctx.fillStyle = "#19102d";
    ctx.beginPath();
    ctx.arc(mx + 11, my - 5, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawAuroraMist(ctx) {
    ctx.save();
    for (const r of this.auroraRibbons) {
      const baseY = this.height * r.yRatio;
      ctx.beginPath();
      for (let x = 0; x <= this.width; x += 28) {
        const y =
          baseY +
          Math.sin(x * r.freq + this.time * r.speed) * r.amp +
          Math.cos(x * r.freq * 1.7 - this.time * r.speed * 0.6) * (r.amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.thickness;
      ctx.lineCap = "round";
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 24;
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawDistantSilhouettes(ctx) {
    const h = this.horizonY;
    // Far ridge & twisted fantasy towers
    ctx.fillStyle = "#160d1f";
    ctx.beginPath();
    ctx.moveTo(0, h + 6);
    ctx.lineTo(0, h - 55);
    ctx.lineTo(this.width * 0.08, h - 85);
    ctx.lineTo(this.width * 0.14, h - 42);
    ctx.lineTo(this.width * 0.24, h - 72);
    ctx.lineTo(this.width * 0.34, h - 35);
    ctx.lineTo(this.width * 0.46, h - 52);
    ctx.lineTo(this.width * 0.54, h - 88);
    ctx.lineTo(this.width * 0.62, h - 46);
    ctx.lineTo(this.width * 0.72, h - 68);
    ctx.lineTo(this.width * 0.86, h - 40);
    ctx.lineTo(this.width * 0.94, h - 92);
    ctx.lineTo(this.width, h - 58);
    ctx.lineTo(this.width, h + 6);
    ctx.closePath();
    ctx.fill();

    // Horizon mist band
    const mist = ctx.createLinearGradient(0, h - 34, 0, h + 30);
    mist.addColorStop(0, "rgba(139, 92, 246, 0)");
    mist.addColorStop(0.5, "rgba(167, 139, 250, 0.22)");
    mist.addColorStop(1, "rgba(26, 18, 30, 0.85)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, h - 34, this.width, 64);

    // Side market stall roofs (simple 2.5D framing)
    this._drawStallAwning(ctx, this.width * 0.02, h - 2, this.width * 0.16, 46, "#7f1d1d", "#f5e6c8");
    this._drawStallAwning(ctx, this.width * 0.82, h - 2, this.width * 0.16, 46, "#1e3a5f", "#f5e6c8");
  }

  _drawStallAwning(ctx, x, y, w, h, colorA, colorB) {
    // Back timber posts
    ctx.fillStyle = "#2c1a0e";
    ctx.fillRect(x + 8, y - h + 8, 8, h + 28);
    ctx.fillRect(x + w - 16, y - h + 8, 8, h + 28);

    // Striped canopy
    const stripes = 6;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.beginPath();
      ctx.moveTo(x + i * sw, y - h + 16);
      ctx.lineTo(x + (i + 1) * sw, y - h + 16);
      ctx.lineTo(x + (i + 1) * sw + 4, y + 6);
      ctx.lineTo(x + i * sw - 4, y + 6);
      ctx.closePath();
      ctx.fill();
    }

    // Warm counter glow
    ctx.fillStyle = "rgba(255, 200, 110, 0.18)";
    ctx.fillRect(x + 12, y + 6, w - 24, 24);
  }

  _drawCobblestonePlaza(ctx) {
    // Dark mossy mortar base
    const base = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
    base.addColorStop(0, "#19151c");
    base.addColorStop(0.5, "#151217");
    base.addColorStop(1, "#0d0b0e");
    ctx.fillStyle = base;
    ctx.fillRect(0, this.horizonY, this.width, this.height - this.horizonY);

    // Individual stones
    for (const s of this.cobbles) {
      const r = s.shade + (s.tint ? 5 : 0);
      const g = s.shade - (s.tint ? 2 : 0);
      const b = s.shade + (s.tint ? 12 : 4);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      const rad = Math.min(6, s.h * 0.28);
      ctx.roundRect(s.x, s.y, s.w, s.h, rad);
      ctx.fill();

      // Top bevel highlight
      ctx.fillStyle = "rgba(255, 235, 205, 0.06)";
      ctx.fillRect(s.x + 3, s.y + 1.5, Math.max(0, s.w - 6), Math.max(1, s.h * 0.22));

      // Mossy edge tuft
      if (s.moss) {
        ctx.fillStyle = "rgba(52, 138, 76, 0.55)";
        ctx.beginPath();
        ctx.ellipse(s.x + s.w * 0.2, s.y + s.h * 0.9, s.w * 0.28, Math.max(2, s.h * 0.22), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawMossCracks(ctx) {
    ctx.save();
    for (const c of this.mossCracks) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale * 0.65);

      ctx.beginPath();
      c.pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(10, 12, 10, 0.72)";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = c.glow ? "rgba(74, 222, 128, 0.45)" : "rgba(46, 125, 68, 0.65)";
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawRuneCircle(ctx) {
    const pulse = 0.88 + 0.12 * Math.sin(this.time * 2.2);
    const rx = Math.min(this.width * 0.22, 240);
    const ry = rx * 0.34; // 2.5D flattened ellipse

    ctx.save();
    ctx.translate(this.centerX, this.runeY);

    // Ground glow wash
    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, rx * 1.35);
    aura.addColorStop(0, `rgba(56, 189, 248, ${(0.28 * pulse).toFixed(3)})`);
    aura.addColorStop(0.5, `rgba(167, 139, 250, ${(0.14 * pulse).toFixed(3)})`);
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.scale(1, 0.42);
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp flattened rune rings
    ctx.save();
    ctx.translate(this.centerX, this.runeY);
    ctx.scale(1, ry / rx);

    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.75 * pulse).toFixed(3)})`;
    ctx.shadowColor = "rgba(56, 189, 248, 0.9)";
    ctx.shadowBlur = 16;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(196, 181, 253, ${(0.65 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating inner arcane star
    ctx.save();
    ctx.rotate(this.time * 0.28);
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.62 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * rx * 0.74;
      const y = Math.sin(a) * rx * 0.74;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Orbiting rune glyphs
    const glyphs = ["ᚱ", "ᛟ", "ᚲ", "ᛉ", "ᚹ", "ᛞ", "ᚨ", "ᛊ"];
    ctx.font = `900 ${Math.round(rx * 0.14)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(224, 242, 254, ${(0.85 * pulse).toFixed(3)})`;
    glyphs.forEach((g, idx) => {
      const a = (idx / glyphs.length) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * rx * 0.89, Math.sin(a) * rx * 0.89);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(g, 0, 0);
      ctx.restore();
    });
    ctx.restore();

    ctx.restore();
  }

  _drawCauldrons(ctx) {
    for (const c of this.cauldrons) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);

      // Ground glow under cauldron
      const glow = ctx.createRadialGradient(0, 18, 6, 0, 18, 82);
      glow.addColorStop(0, c.glow);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 18, 82, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cast-iron legs
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-26, 16, 10, 18);
      ctx.fillRect(16, 16, 10, 18);

      // Iron pot belly
      const potGrad = ctx.createRadialGradient(-12, -4, 6, 0, 4, 42);
      potGrad.addColorStop(0, "#4b5563");
      potGrad.addColorStop(0.55, "#1f2937");
      potGrad.addColorStop(1, "#09090b");
      ctx.fillStyle = potGrad;
      ctx.beginPath();
      ctx.arc(0, 4, 34, 0, Math.PI * 2);
      ctx.fill();

      // Thick cauldron rim
      ctx.fillStyle = "#27272a";
      ctx.strokeStyle = "#52525b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -18, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bubbling magical brew surface
      const brewGrad = ctx.createRadialGradient(0, -18, 2, 0, -18, 26);
      brewGrad.addColorStop(0, "#ffffff");
      brewGrad.addColorStop(0.35, c.color);
      brewGrad.addColorStop(1, c.darkColor);
      ctx.fillStyle = brewGrad;
      ctx.beginPath();
      ctx.ellipse(0, -18, 25, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising bubbles & glow mist
      for (const b of c.bubbles) {
        const bx = b.ox + Math.sin(this.time * 3 + b.wobble) * 7;
        const by = -20 - b.progress * 64;
        const alpha = (1 - b.progress) * 0.85;
        ctx.fillStyle = c.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(bx, by, b.r * (1 - b.progress * 0.45), 0, Math.PI * 2);
        ctx.fill();

        // Highlight glint on bubble
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.25, by - b.r * 0.25, Math.max(1, b.r * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  _drawStreetLamps(ctx) {
    for (const lamp of this.lamps) {
      const flicker =
        0.86 +
        0.09 * Math.sin(this.time * 9.5 + lamp.phase) +
        0.05 * Math.cos(this.time * 17.3 + lamp.phase * 1.4);

      ctx.save();
      ctx.translate(lamp.x, lamp.y);
      ctx.scale(lamp.scale, lamp.scale);

      // Ground light pool
      const pool = ctx.createRadialGradient(0, 12, 4, 0, 12, 95);
      pool.addColorStop(0, `rgba(255, 200, 110, ${(0.28 * flicker).toFixed(3)})`);
      pool.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(0, 12, 95, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iron post
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(-4, -108, 8, 120);
      ctx.fillRect(-10, 6, 20, 10);

      // Curved bracket
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -100);
      ctx.quadraticCurveTo(14, -118, 22, -104);
      ctx.stroke();

      // Lantern halo
      const lx = 22;
      const ly = -92;
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58 * flicker);
      halo.addColorStop(0, `rgba(255, 232, 160, ${(0.85 * flicker).toFixed(3)})`);
      halo.addColorStop(0.4, `rgba(251, 146, 60, ${(0.32 * flicker).toFixed(3)})`);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, 58 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Lantern glass & cap
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(1, 0.92 * flicker).toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(lx - 7, ly - 9, 14, 18, 3);
      ctx.fill();

      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.moveTo(lx - 10, ly - 9);
      ctx.lineTo(lx, ly - 17);
      ctx.lineTo(lx + 10, ly - 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(lx - 8, ly + 9, 16, 4);

      ctx.restore();
    }
  }

  _drawStringLights(ctx) {
    ctx.save();
    for (const line of this.stringLines) {
      const sway = Math.sin(this.time * 1.15 + line.phase) * 9;
      const cx = (line.x1 + line.x2) * 0.5;
      const cy = (line.y1 + line.y2) * 0.5 + line.sag + sway;

      // Wire
      ctx.strokeStyle = "rgba(25, 18, 12, 0.88)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.quadraticCurveTo(cx, cy, line.x2, line.y2);
      ctx.stroke();

      // Warm glowing bulbs along quadratic curve
      const palette = ["#ffd166", "#ffb703", "#f4a261", "#fde68a", "#c084fc"];
      for (let i = 1; i < line.count; i++) {
        const t = i / line.count;
        const inv = 1 - t;
        const bx = inv * inv * line.x1 + 2 * inv * t * cx + t * t * line.x2;
        const by = inv * inv * line.y1 + 2 * inv * t * cy + t * t * line.y2 + 6;
        const bulbColor = palette[i % palette.length];
        const glowPulse = 0.82 + 0.18 * Math.sin(this.time * 3.1 + i * 1.3 + line.phase);

        const g = ctx.createRadialGradient(bx, by, 1, bx, by, 22 * glowPulse);
        g.addColorStop(0, bulbColor);
        g.addColorStop(0.45, "rgba(255, 209, 102, 0.28)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, 22 * glowPulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff8dc";
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawFireflies(ctx) {
    ctx.save();
    for (const f of this.fireflies) {
      const pulse = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(this.time * f.speed + f.phase), 2);
      const glow = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.r * 5.2);
      glow.addColorStop(0, `rgba(${f.color}, ${(0.95 * pulse).toFixed(3)})`);
      glow.addColorStop(0.4, `rgba(${f.color}, ${(0.32 * pulse).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${f.color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 240, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.MarketWorld = MarketWorld;
