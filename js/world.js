/**
 * Goblin Market — Anime Fantasy Illustration World Renderer
 * Features crisp dark ink outlines, cel-shaded highlights, warm golden lantern
 * light pools, half-timbered medieval cottages with glowing mullioned windows,
 * and a curved cobblestone avenue leading to the central shrine.
 */

class MarketWorld {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.ink = "#140c18";

    // Seeded pseudo-random generator for stable plaza layout
    let seed = 4219;
    this._rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    this._initLayout();
  }

  _initLayout() {
    const w = this.width;
    const h = this.height;
    this.horizonY = h * 0.36;
    this.centerX = w * 0.5;
    this.runeY = h * 0.68;

    this.stars = this._createStars(95);
    this.clouds = this._createClouds();
    this.auroraRibbons = this._createAuroraRibbons();
    this.cobbles = this._createCobblestones();
    this.avenueStones = this._createAvenueCobbles();
    this.mossCracks = this._createMossCracks();
    this.grassTufts = this._createGrassTufts();
    this.fireflies = this._createFireflies(44);
    this.smokePuffs = this._createSmokePuffs();

    this.cauldrons = [
      {
        x: w * 0.21,
        y: h * 0.64,
        scale: 1.0,
        color: "#4ade80",
        midColor: "#16a34a",
        darkColor: "#14532d",
        glow: "rgba(74, 222, 128, 0.52)",
        bubbles: this._createBubbles(12),
      },
      {
        x: w * 0.79,
        y: h * 0.66,
        scale: 1.05,
        color: "#c084fc",
        midColor: "#9333ea",
        darkColor: "#3b0764",
        glow: "rgba(192, 132, 252, 0.54)",
        bubbles: this._createBubbles(12),
      },
    ];

    this.lamps = [
      { x: w * 0.13, y: h * 0.54, scale: 0.92, phase: 0.2 },
      { x: w * 0.87, y: h * 0.54, scale: 0.92, phase: 2.1 },
      { x: w * 0.06, y: h * 0.78, scale: 1.18, phase: 4.0 },
      { x: w * 0.94, y: h * 0.78, scale: 1.18, phase: 1.4 },
    ];

    this.stringLines = [
      { x1: -20, y1: h * 0.22, x2: w + 20, y2: h * 0.24, sag: 74, count: 14, phase: 0 },
      { x1: w * 0.06, y1: h * 0.34, x2: w * 0.94, y2: h * 0.33, sag: 52, count: 12, phase: 1.7 },
    ];
  }

  resize(width, height) {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this._initLayout();
  }

  _createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: this._rand() * this.width,
        y: this._rand() * this.horizonY * 0.9,
        r: 0.8 + this._rand() * 1.9,
        phase: this._rand() * Math.PI * 2,
        speed: 0.8 + this._rand() * 2.2,
      });
    }
    return stars;
  }

  _createClouds() {
    return [
      { x: this.width * 0.16, y: this.height * 0.13, w: 210, h: 34, speed: 6 },
      { x: this.width * 0.54, y: this.height * 0.10, w: 260, h: 38, speed: 4.5 },
      { x: this.width * 0.86, y: this.height * 0.19, w: 190, h: 30, speed: 5.2 },
    ];
  }

  _createAuroraRibbons() {
    return [
      { yRatio: 0.13, amp: 20, freq: 0.0044, speed: 0.32, color: "rgba(94, 234, 212, 0.14)", thickness: 48 },
      { yRatio: 0.19, amp: 24, freq: 0.0036, speed: -0.24, color: "rgba(192, 132, 252, 0.14)", thickness: 56 },
    ];
  }

  _createCobblestones() {
    const stones = [];
    const rows = 15;
    for (let r = 0; r < rows; r++) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      const y = this.horizonY + Math.pow(t0, 1.38) * (this.height - this.horizonY);
      const yNext = this.horizonY + Math.pow(t1, 1.38) * (this.height - this.horizonY);
      const rowH = Math.max(8, yNext - y);
      const depthScale = 0.42 + t0 * 0.95;
      const stoneW = 56 * depthScale;
      const cols = Math.ceil(this.width / stoneW) + 2;
      const offset = (r % 2) * (stoneW * 0.5);

      for (let c = -1; c < cols; c++) {
        const w = stoneW * (0.86 + this._rand() * 0.12);
        const h = rowH * (0.82 + this._rand() * 0.11);
        const x = c * stoneW + offset + (this._rand() - 0.5) * 4;
        const shade = Math.floor(42 + this._rand() * 22 + t0 * 14);
        stones.push({
          x,
          y,
          w,
          h,
          shade,
          warm: this._rand() < 0.42,
          moss: this._rand() < 0.18,
        });
      }
    }
    return stones;
  }

  /** Centerline X of the curved cobblestone avenue at normalized vertical depth t ∈ [0,1]. */
  _avenueCenterX(t) {
    // Sweeps in a gentle S-curve from foreground right-of-center to central shrine
    return this.width * 0.5 + Math.sin(t * Math.PI * 1.45 - 0.4) * (this.width * 0.09) * t;
  }

  _createAvenueCobbles() {
    const stones = [];
    const rows = 20;
    for (let r = 0; r < rows; r++) {
      const t = r / rows;
      const y = this.horizonY + 14 + Math.pow(t, 1.28) * (this.height - this.horizonY - 10);
      const cx = this._avenueCenterX(t);
      const roadW = 86 + t * 235;
      const stoneH = 8 + t * 18;
      const cols = 5 + Math.floor(t * 2);
      const sw = roadW / cols;
      const rowOffset = (r % 2) * (sw * 0.25);

      for (let c = 0; c < cols; c++) {
        const sx = cx - roadW * 0.5 + c * sw + rowOffset * 0.3 + (this._rand() - 0.5) * 2;
        const w = sw * (0.84 + this._rand() * 0.1);
        const h = stoneH * (0.78 + this._rand() * 0.14);
        const isEdge = c === 0 || c === cols - 1;
        stones.push({
          x: sx,
          y,
          w,
          h,
          isEdge,
          tint: this._rand(),
        });
      }
    }
    return stones;
  }

  _createMossCracks() {
    const cracks = [];
    for (let i = 0; i < 20; i++) {
      const t = 0.14 + this._rand() * 0.82;
      const y = this.horizonY + Math.pow(t, 1.35) * (this.height - this.horizonY);
      const x = this._rand() * this.width;
      const segments = 3 + Math.floor(this._rand() * 2);
      const pts = [{ x: 0, y: 0 }];
      let cx = 0;
      let cy = 0;
      for (let s = 0; s < segments; s++) {
        cx += (this._rand() - 0.5) * (32 + t * 26);
        cy += (this._rand() - 0.35) * (12 + t * 12);
        pts.push({ x: cx, y: cy });
      }
      cracks.push({ x, y, pts, glow: this._rand() < 0.35, scale: 0.55 + t * 0.65 });
    }
    return cracks;
  }

  _createGrassTufts() {
    const tufts = [];
    for (let i = 0; i < 28; i++) {
      const t = 0.1 + this._rand() * 0.88;
      const y = this.horizonY + 12 + Math.pow(t, 1.28) * (this.height - this.horizonY - 12);
      const cx = this._avenueCenterX(t);
      const roadW = 92 + t * 240;
      const side = this._rand() < 0.5 ? -1 : 1;
      const x = cx + side * (roadW * 0.5 + 10 + this._rand() * 140);
      if (x < 24 || x > this.width - 24) continue;
      tufts.push({ x, y, s: 0.65 + t * 0.75, phase: this._rand() * Math.PI * 2 });
    }
    return tufts;
  }

  _createSmokePuffs() {
    const puffs = [];
    for (let i = 0; i < 10; i++) {
      puffs.push({
        progress: i / 10,
        chimney: i % 2,
        wobble: this._rand() * Math.PI * 2,
      });
    }
    return puffs;
  }

  _createFireflies(count) {
    const flies = [];
    for (let i = 0; i < count; i++) {
      const isWarm = this._rand() < 0.72;
      flies.push({
        x: this._rand() * this.width,
        y: this.height * 0.16 + this._rand() * (this.height * 0.78),
        vx: (this._rand() - 0.5) * 18,
        vy: (this._rand() - 0.5) * 12,
        r: 1.8 + this._rand() * 2.2,
        phase: this._rand() * Math.PI * 2,
        speed: 1.5 + this._rand() * 2.2,
        color: isWarm ? "254, 240, 138" : "196, 181, 253",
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

    for (const c of this.clouds) {
      c.x += c.speed * clampedDt;
      if (c.x - c.w > this.width + 40) c.x = -c.w - 40;
    }

    for (const p of this.smokePuffs) {
      p.progress += clampedDt * 0.22;
      if (p.progress >= 1) p.progress -= 1;
    }

    for (const f of this.fireflies) {
      f.x += (f.vx + Math.sin(this.time * 0.9 + f.phase) * 11) * clampedDt;
      f.y += (f.vy + Math.cos(this.time * 1.1 + f.phase) * 8) * clampedDt;
      if (f.x < -12) f.x = this.width + 12;
      if (f.x > this.width + 12) f.x = -12;
      if (f.y < this.height * 0.08) f.y = this.height * 0.92;
      if (f.y > this.height * 0.96) f.y = this.height * 0.14;
    }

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
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    this._drawTwilightSky(ctx);
    this._drawAuroraMist(ctx);
    this._drawDistantSilhouettes(ctx);
    this._drawCobblestonePlaza(ctx);
    this._drawCurvedAvenue(ctx);
    this._drawMossCracks(ctx);
    this._drawGrassTufts(ctx);
    this._drawHalfTimberedCottages(ctx);
    this._drawCentralShrine(ctx);
    this._drawRuneCircle(ctx);
    this._drawCauldrons(ctx);
    this._drawStreetLamps(ctx);
    this._drawStringLights(ctx);
    this._drawFireflies(ctx);
    ctx.restore();
  }

  /**
   * Draw purple twilight mist slow zones (Levels 4 & 7).
   */
  drawFogZones(ctx, zones) {
    if (!zones || zones.length === 0) return;
    ctx.save();
    for (const z of zones) {
      const drift = Math.sin(this.time * 1.4 + z.x * 0.02) * 8;
      const pulse = 0.78 + 0.22 * Math.sin(this.time * 2.1 + z.y * 0.01);
      ctx.save();
      ctx.translate(z.x + drift, z.y);
      const grad = ctx.createRadialGradient(0, 0, z.rx * 0.12, 0, 0, z.rx);
      grad.addColorStop(0, `rgba(147, 51, 234, ${(0.42 * pulse).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(88, 28, 135, ${(0.28 * pulse).toFixed(3)})`);
      grad.addColorStop(1, "rgba(88, 28, 135, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, z.rx, z.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(216, 180, 254, ${(0.28 * pulse).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 0, z.rx * 0.86, z.ry * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Draw foreground anime villager & goblin crowds in the bottom-left and
   * bottom-right corners (drawn after depth-sorted entities for rich framing).
   */
  drawForegroundCrowds(ctx) {
    const w = this.width;
    const h = this.height;
    const ink = this.ink;

    const members = [
      // Bottom-left corner crowd (villagers & goblin spectator)
      { x: 42, y: h - 18, scale: 1.25, kind: "villager", cloak: "#3b82f6", hair: "#fde68a", facing: 1, phase: 0.3 },
      { x: 96, y: h - 8, scale: 1.12, kind: "goblin", cloak: "#581c87", skin: "#65a30d", facing: 1, phase: 1.5 },
      { x: 146, y: h - 20, scale: 0.98, kind: "villager", cloak: "#e11d48", hair: "#7c2d12", facing: 1, phase: 2.8 },
      // Bottom-right corner crowd (goblin & villagers)
      { x: w - 44, y: h - 16, scale: 1.26, kind: "villager", cloak: "#9333ea", hair: "#f8fafc", facing: -1, phase: 0.9 },
      { x: w - 102, y: h - 6, scale: 1.14, kind: "goblin", cloak: "#0f766e", skin: "#4ade80", facing: -1, phase: 2.2 },
      { x: w - 152, y: h - 22, scale: 0.96, kind: "villager", cloak: "#d97706", hair: "#334155", facing: -1, phase: 3.4 },
    ];

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    for (const m of members) {
      const bob = Math.sin(this.time * 2.2 + m.phase) * 2.2;
      ctx.save();
      ctx.translate(m.x, m.y + bob);
      ctx.scale(m.scale * m.facing, m.scale);

      // Soft warm silhouette shadow base
      ctx.fillStyle = "rgba(10, 6, 16, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cloak / shoulders
      ctx.fillStyle = m.cloak;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-19, 6);
      ctx.quadraticCurveTo(-17, -26, 0, -28);
      ctx.quadraticCurveTo(17, -26, 19, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm rim-light highlight on plaza-facing edge
      ctx.fillStyle = "rgba(255, 226, 150, 0.2)";
      ctx.beginPath();
      ctx.moveTo(4, -26);
      ctx.quadraticCurveTo(15, -22, 16, 4);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();

      if (m.kind === "goblin") {
        // Pointed goblin ears
        ctx.fillStyle = m.skin;
        ctx.beginPath();
        ctx.moveTo(-11, -38);
        ctx.lineTo(-24, -44);
        ctx.lineTo(-10, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(11, -38);
        ctx.lineTo(24, -44);
        ctx.lineTo(10, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Head
        ctx.beginPath();
        ctx.arc(0, -37, 12.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing yellow eye looking toward plaza
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(5, -38, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else {
        // Villager head
        ctx.fillStyle = "#fde2c6";
        ctx.beginPath();
        ctx.arc(0, -38, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Hair / cozy hood silhouette
        ctx.fillStyle = m.hair;
        ctx.beginPath();
        ctx.arc(-1, -40, 12.6, Math.PI * 0.85, Math.PI * 2.15);
        ctx.lineTo(10, -34);
        ctx.quadraticCurveTo(0, -40, -11, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Anime eye glint
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.ellipse(5, -37.5, 1.9, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Shifting Arcane Street Barriers (Level 2) — Anime Ink & Cel-Shaded
  // ---------------------------------------------------------------------------

  drawBarrierTelegraphs(ctx, barriers, warningProgress = 0) {
    if (!barriers || barriers.length === 0 || warningProgress <= 0) return;

    const pulse = 0.5 + 0.5 * Math.sin(this.time * (10 + warningProgress * 10));
    const alpha = Math.min(1, 0.28 + warningProgress * 0.55) * (0.65 + 0.35 * pulse);

    ctx.save();
    for (const b of barriers) {
      ctx.fillStyle = `rgba(244, 63, 94, ${(alpha * 0.26).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8);
      ctx.fill();

      ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.96).toFixed(3)})`;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -this.time * 42;
      ctx.shadowColor = "rgba(244, 63, 94, 0.85)";
      ctx.shadowBlur = 10 + pulse * 8;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 6);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(251, 113, 133, ${(alpha * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      const step = 22;
      ctx.beginPath();
      for (let ox = 10; ox < b.w - 4; ox += step) {
        ctx.moveTo(b.x + ox, b.y + b.h - 4);
        ctx.lineTo(b.x + ox, b.y - 10 - pulse * 14);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBarrier(ctx, barrier, riseAmount = 1, isWarning = false, warningProgress = 0) {
    const b = barrier;
    const wallHeight = 38 * Math.max(0.08, Math.min(1, riseAmount));
    const pulse = 0.72 + 0.28 * Math.sin(this.time * (isWarning ? 14 : 3.2) + b.x * 0.02);
    const glowRgb = isWarning ? "251, 113, 133" : "56, 189, 248";
    const accentHex = isWarning ? "#fde047" : "#d8b4fe";
    const topHex = isWarning ? "#fda4af" : "#bae6fd";

    ctx.save();

    // Inked contact shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.52)";
    ctx.beginPath();
    ctx.roundRect(b.x - 4, b.y + 4, b.w + 8, b.h + 5, 8);
    ctx.fill();

    // Arcane floor glow
    ctx.fillStyle = `rgba(${glowRgb}, ${(0.24 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(b.x - 8, b.y - 4, b.w + 16, b.h + 12, 10);
    ctx.fill();

    // Front cel-shaded wall face with crisp ink outline
    const frontY = b.y + b.h - wallHeight;
    ctx.fillStyle = isWarning ? "#501e36" : "#252048";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(b.x, frontY, b.w, wallHeight, 5);
    ctx.fill();

    // Hard lower shadow cel band
    ctx.fillStyle = isWarning ? "#2e1020" : "#15122b";
    ctx.fillRect(b.x + 2, b.y + b.h - wallHeight * 0.36, b.w - 4, wallHeight * 0.36 - 1);
    ctx.beginPath();
    ctx.roundRect(b.x, frontY, b.w, wallHeight, 5);
    ctx.stroke();

    // Top stone slab surface (brighter cel tone)
    ctx.fillStyle = isWarning ? "#882946" : "#3b3a78";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y - wallHeight, b.w, b.h, 5);
    ctx.fill();
    ctx.stroke();

    // Crisp cel-shaded highlight strip along upper edge
    ctx.fillStyle = isWarning ? "rgba(254, 205, 211, 0.36)" : "rgba(186, 230, 253, 0.32)";
    ctx.beginPath();
    ctx.roundRect(b.x + 4, b.y - wallHeight + 3, b.w - 8, Math.max(4, b.h * 0.34), 3);
    ctx.fill();

    // Glowing arcane trim
    ctx.strokeStyle = `rgba(${glowRgb}, ${(0.72 + 0.28 * pulse).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = `rgba(${glowRgb}, 0.9)`;
    ctx.shadowBlur = isWarning ? 12 + warningProgress * 8 : 8;
    ctx.beginPath();
    ctx.roundRect(b.x + 2, b.y - wallHeight + 2, b.w - 4, b.h - 4, 4);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Arcane rune diamonds along the front face
    const runeCount = Math.max(1, Math.floor(b.w / 46));
    const runeSpacing = b.w / (runeCount + 1);
    const runeCenterY = b.y + b.h - wallHeight * 0.5;
    for (let i = 1; i <= runeCount; i++) {
      const rx = b.x + runeSpacing * i;
      ctx.fillStyle = accentHex;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.72 + 0.28 * pulse;
      ctx.beginPath();
      ctx.moveTo(rx, runeCenterY - 6.5);
      ctx.lineTo(rx + 5.5, runeCenterY);
      ctx.lineTo(rx, runeCenterY + 6.5);
      ctx.lineTo(rx - 5.5, runeCenterY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // End bollards / inked arcane pylons
    const pillars =
      b.w >= b.h
        ? [
            { x: b.x + 9, y: b.y + b.h * 0.5 - wallHeight },
            { x: b.x + b.w - 9, y: b.y + b.h * 0.5 - wallHeight },
          ]
        : [
            { x: b.x + b.w * 0.5, y: b.y + 9 - wallHeight },
            { x: b.x + b.w * 0.5, y: b.y + b.h - 9 - wallHeight },
          ];

    for (const py of pillars) {
      ctx.fillStyle = "#1f1933";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(py.x, py.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.shadowColor = topHex;
      ctx.shadowBlur = 10 * pulse;
      ctx.beginPath();
      ctx.arc(py.x, py.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Specular anime dot
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(py.x - 1.3, py.y - 1.3, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isWarning && warningProgress > 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.28 * pulse * warningProgress).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x - 2, b.y - wallHeight - 2, b.w + 4, b.h + 4, 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawShiftWarningBar(ctx, shiftState) {
    if (!shiftState || !shiftState.active) return;

    const { timeLeft, interval, warningDuration, isWarning, layoutIndex, layoutCount } = shiftState;
    const barW = 360;
    const barH = 16;
    const cx = this.width * 0.5;
    const x = cx - barW * 0.5;
    const y = 34;

    const warnRatio = isWarning
      ? Math.max(0, Math.min(1, (warningDuration - timeLeft) / warningDuration))
      : 0;
    const pulse = isWarning ? 0.5 + 0.5 * Math.sin(this.time * (12 + warnRatio * 10)) : 0;
    const fillRatio = Math.max(0, Math.min(1, timeLeft / Math.max(0.001, interval)));

    ctx.save();

    if (isWarning) {
      const vigAlpha = (0.08 + 0.14 * pulse) * (0.4 + 0.6 * warnRatio);
      const vig = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.55,
        this.height * 0.28,
        this.width * 0.5,
        this.height * 0.55,
        this.width * 0.68
      );
      vig.addColorStop(0, "rgba(244, 63, 94, 0)");
      vig.addColorStop(1, `rgba(244, 63, 94, ${vigAlpha.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Crisp inked plaque frame
    ctx.fillStyle = "#261624";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(x - 13, y - 21, barW + 26, barH + 30, 11);
    ctx.stroke();

    ctx.fillStyle = "rgba(26, 16, 30, 0.94)";
    ctx.strokeStyle = isWarning
      ? `rgba(251, 113, 133, ${(0.75 + 0.25 * pulse).toFixed(3)})`
      : "#f0c975";
    ctx.lineWidth = isWarning ? 2.5 : 2;
    if (isWarning) {
      ctx.shadowColor = "rgba(244, 63, 94, 0.85)";
      ctx.shadowBlur = 14 + pulse * 10;
    }
    ctx.beginPath();
    ctx.roundRect(x - 12, y - 20, barW + 24, barH + 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = '800 11.5px "Cinzel", Georgia, serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isWarning ? "#fda4af" : "#fef3c7";
    const label = isWarning
      ? "⚠ BARRIERS SHIFTING!"
      : `ARCANE SHIFT · MAZE ${layoutIndex + 1}/${layoutCount}`;
    ctx.fillText(label, x, y - 9);

    ctx.textAlign = "right";
    ctx.fillStyle = isWarning ? "#fde047" : "#7dd3fc";
    ctx.fillText(`${Math.max(0, timeLeft).toFixed(1)}s`, x + barW, y - 9);

    ctx.fillStyle = "#0c0710";
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 6);
    ctx.fill();

    const fillW = Math.max(0, (barW - 4) * (isWarning ? timeLeft / warningDuration : fillRatio));
    if (fillW > 1) {
      const grad = ctx.createLinearGradient(x, y, x + barW, y);
      if (isWarning) {
        grad.addColorStop(0, "#e11d48");
        grad.addColorStop(0.55, "#f97316");
        grad.addColorStop(1, "#fde047");
      } else {
        grad.addColorStop(0, "#6366f1");
        grad.addColorStop(0.5, "#38bdf8");
        grad.addColorStop(1, "#fde047");
      }
      ctx.fillStyle = grad;
      ctx.globalAlpha = isWarning ? 0.78 + 0.22 * pulse : 0.95;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, fillW, barH - 4, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Cel highlight strip
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.fillRect(x + 5, y + 2, Math.max(0, fillW - 6), 4);

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Sky, Clouds & Horizon
  // ---------------------------------------------------------------------------

  _drawTwilightSky(ctx) {
    // Rich Makoto Shinkai-inspired anime twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, this.horizonY + 26);
    sky.addColorStop(0, "#0d0b26");
    sky.addColorStop(0.32, "#24194a");
    sky.addColorStop(0.64, "#5a2a5c");
    sky.addColorStop(0.86, "#9c4755");
    sky.addColorStop(1, "#d98254");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.horizonY + 26);

    // Twinkling stars (upper twilight band)
    for (const s of this.stars) {
      const fade = Math.max(0, 1 - s.y / (this.horizonY * 0.9));
      const tw = (0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase)) * fade;
      if (tw <= 0.05) continue;
      ctx.fillStyle = `rgba(255, 248, 224, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent twilight moon with crisp cel halo
    const mx = this.width * 0.77;
    const my = this.height * 0.135;
    const moonHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 118);
    moonHalo.addColorStop(0, "rgba(255, 236, 179, 0.5)");
    moonHalo.addColorStop(0.42, "rgba(249, 168, 212, 0.16)");
    moonHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 118, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(mx, my, 27, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#221847";
    ctx.beginPath();
    ctx.arc(mx + 11, my - 5, 23, 0, Math.PI * 2);
    ctx.fill();

    // Cel-shaded anime twilight clouds with warm rim-lights
    for (const c of this.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);

      // Cloud shadow base
      ctx.fillStyle = "rgba(44, 24, 62, 0.62)";
      ctx.beginPath();
      ctx.ellipse(0, 0, c.w * 0.5, c.h * 0.52, 0, 0, Math.PI * 2);
      ctx.ellipse(-c.w * 0.25, 4, c.w * 0.32, c.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(c.w * 0.26, 3, c.w * 0.3, c.h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm sunset underside rim
      ctx.fillStyle = "rgba(251, 191, 116, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, 8, c.w * 0.44, c.h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft lavender-cream crown
      ctx.fillStyle = "rgba(255, 237, 213, 0.26)";
      ctx.beginPath();
      ctx.ellipse(-c.w * 0.08, -7, c.w * 0.3, c.h * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 22;
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawDistantSilhouettes(ctx) {
    const h = this.horizonY;
    // Far rolling fantasy hills & distant spire silhouettes
    ctx.fillStyle = "#221630";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h + 10);
    ctx.lineTo(0, h - 42);
    ctx.quadraticCurveTo(this.width * 0.14, h - 88, this.width * 0.28, h - 38);
    ctx.quadraticCurveTo(this.width * 0.42, h - 68, this.width * 0.52, h - 98);
    ctx.lineTo(this.width * 0.56, h - 48);
    ctx.quadraticCurveTo(this.width * 0.72, h - 78, this.width * 0.88, h - 40);
    ctx.lineTo(this.width, h - 56);
    ctx.lineTo(this.width, h + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm golden horizon mist separating town silhouette from sky
    const mist = ctx.createLinearGradient(0, h - 38, 0, h + 32);
    mist.addColorStop(0, "rgba(251, 191, 116, 0)");
    mist.addColorStop(0.5, "rgba(249, 168, 120, 0.24)");
    mist.addColorStop(1, "rgba(24, 16, 30, 0.92)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, h - 38, this.width, 70);
  }

  // ---------------------------------------------------------------------------
  // Ground Plaza & Curved Cobblestone Avenue
  // ---------------------------------------------------------------------------

  _drawCobblestonePlaza(ctx) {
    const base = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
    base.addColorStop(0, "#1c1824");
    base.addColorStop(0.55, "#191520");
    base.addColorStop(1, "#110d15");
    ctx.fillStyle = base;
    ctx.fillRect(0, this.horizonY, this.width, this.height - this.horizonY);

    for (const s of this.cobbles) {
      const r = s.shade + (s.warm ? 7 : 0);
      const g = s.shade + (s.warm ? 2 : -1);
      const b = s.shade + (s.warm ? 1 : 10);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.strokeStyle = "rgba(12, 8, 16, 0.65)";
      ctx.lineWidth = 1.2;
      const rad = Math.min(6, s.h * 0.28);
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, rad);
      ctx.fill();
      ctx.stroke();

      // Cel top highlight
      ctx.fillStyle = "rgba(255, 232, 195, 0.08)";
      ctx.fillRect(s.x + 3, s.y + 1.5, Math.max(0, s.w - 6), Math.max(1.2, s.h * 0.24));

      if (s.moss) {
        ctx.fillStyle = "rgba(52, 148, 84, 0.62)";
        ctx.beginPath();
        ctx.ellipse(s.x + s.w * 0.2, s.y + s.h * 0.9, s.w * 0.28, Math.max(2, s.h * 0.24), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawCurvedAvenue(ctx) {
    const steps = 28;
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = this.horizonY + 12 + Math.pow(t, 1.28) * (this.height - this.horizonY - 8);
      const cx = this._avenueCenterX(t);
      const halfW = (92 + t * 250) * 0.5;
      leftPts.push({ x: cx - halfW, y });
      rightPts.push({ x: cx + halfW, y });
    }

    ctx.save();

    // Soft warm golden glow wash along the avenue leading to the shrine
    ctx.beginPath();
    leftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x - 10, p.y) : ctx.lineTo(p.x - 10, p.y)));
    for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x + 10, rightPts[i].y);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 204, 112, 0.08)";
    ctx.fill();

    // Road mortar bed with crisp ink curb borders
    ctx.beginPath();
    leftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();
    const bedGrad = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
    bedGrad.addColorStop(0, "#3a2e38");
    bedGrad.addColorStop(0.5, "#2b222e");
    bedGrad.addColorStop(1, "#1e1722");
    ctx.fillStyle = bedGrad;
    ctx.fill();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Raised warm-stone curb lines
    ctx.strokeStyle = "rgba(253, 224, 155, 0.24)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    leftPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x + 3, p.y) : ctx.lineTo(p.x + 3, p.y)));
    ctx.stroke();
    ctx.beginPath();
    rightPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x - 3, p.y) : ctx.lineTo(p.x - 3, p.y)));
    ctx.stroke();

    // Inked, cel-shaded curved avenue flagstones
    for (const s of this.avenueStones) {
      let base = s.isEdge ? "#63535b" : s.tint > 0.55 ? "#5a4b52" : "#4b3e47";
      if (s.tint > 0.85) base = "#6d5b56";
      ctx.fillStyle = base;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, Math.min(5, s.h * 0.35));
      ctx.fill();
      ctx.stroke();

      // Cel-shaded warm golden top bevel
      ctx.fillStyle = s.isEdge ? "rgba(254, 240, 180, 0.22)" : "rgba(255, 228, 175, 0.14)";
      ctx.fillRect(s.x + 2, s.y + 1.5, Math.max(0, s.w - 4), Math.max(1.5, s.h * 0.28));
    }

    ctx.restore();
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
      ctx.strokeStyle = "rgba(10, 8, 12, 0.78)";
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = c.glow ? "rgba(74, 222, 128, 0.48)" : "rgba(52, 138, 76, 0.68)";
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawGrassTufts(ctx) {
    ctx.save();
    for (const g of this.grassTufts) {
      const sway = Math.sin(this.time * 2.1 + g.phase) * 2.5;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.scale(g.s, g.s);
      ctx.fillStyle = "#2d7a47";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.quadraticCurveTo(-8 + sway * 0.5, -10, -11 + sway, -12);
      ctx.quadraticCurveTo(-3, -6, 0, -14);
      ctx.quadraticCurveTo(3, -6, 9 + sway, -11);
      ctx.quadraticCurveTo(7 + sway * 0.4, -4, 7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Half-Timbered Medieval Cottages with Glowing Mullioned Windows
  // ---------------------------------------------------------------------------

  _drawHalfTimberedCottages(ctx) {
    const w = this.width;
    const h = this.horizonY;

    // Left foreground cottage & mid cottage framing the avenue
    this._drawCottage(ctx, {
      x: w * 0.01,
      baseY: h + 38,
      w: w * 0.165,
      wallH: 126,
      roofH: 74,
      roofColor: "#4c2b4e",
      roofHighlight: "#7b4372",
      plaster: "#f3e3c6",
      plasterShade: "#d4b990",
      chimneySide: -1,
      chimneyIdx: 0,
      hasDoor: true,
    });

    this._drawCottage(ctx, {
      x: w * 0.175,
      baseY: h + 16,
      w: w * 0.135,
      wallH: 96,
      roofH: 58,
      roofColor: "#7c3238",
      roofHighlight: "#a84a50",
      plaster: "#ead6b3",
      plasterShade: "#c7ab80",
      chimneySide: 1,
      chimneyIdx: -1,
      hasDoor: false,
    });

    // Right mid cottage & foreground cottage
    this._drawCottage(ctx, {
      x: w * 0.69,
      baseY: h + 16,
      w: w * 0.135,
      wallH: 98,
      roofH: 58,
      roofColor: "#2d4c6b",
      roofHighlight: "#47729b",
      plaster: "#f0dfc0",
      plasterShade: "#cbb089",
      chimneySide: -1,
      chimneyIdx: -1,
      hasDoor: false,
    });

    this._drawCottage(ctx, {
      x: w * 0.825,
      baseY: h + 38,
      w: w * 0.165,
      wallH: 128,
      roofH: 76,
      roofColor: "#6d333b",
      roofHighlight: "#9c4c56",
      plaster: "#f5e6cc",
      plasterShade: "#d2b68c",
      chimneySide: 1,
      chimneyIdx: 1,
      hasDoor: true,
    });
  }

  _drawCottage(ctx, cfg) {
    const { x, baseY, w, wallH, roofH, roofColor, roofHighlight, plaster, plasterShade, chimneySide, chimneyIdx, hasDoor } = cfg;
    const topY = baseY - wallH;
    const midY = baseY - wallH * 0.46;
    const cx = x + w * 0.5;
    const stoneH = 28;

    ctx.save();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;

    // Ground warm light spill beneath cottage
    const spill = ctx.createRadialGradient(cx, baseY + 10, 12, cx, baseY + 10, w * 0.72);
    spill.addColorStop(0, "rgba(255, 200, 102, 0.22)");
    spill.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 10, w * 0.72, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone chimney + gentle anime smoke wisps
    const chimX = chimneySide < 0 ? x + w * 0.2 : x + w * 0.72;
    const chimY = topY - roofH + 14;
    ctx.fillStyle = "#524a5e";
    ctx.beginPath();
    ctx.roundRect(chimX, chimY, 18, 42, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#362f40";
    ctx.fillRect(chimX - 2, chimY - 4, 22, 6);
    ctx.strokeRect(chimX - 2, chimY - 4, 22, 6);

    if (chimneyIdx >= 0) {
      for (const puff of this.smokePuffs) {
        if (puff.chimney !== chimneyIdx) continue;
        const p = puff.progress;
        const sx = chimX + 9 + Math.sin(this.time * 1.4 + puff.wobble) * (6 + p * 12) + p * 16;
        const sy = chimY - 8 - p * 66;
        const sr = 6 + p * 14;
        ctx.fillStyle = `rgba(235, 226, 240, ${((1 - p) * 0.34).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Main plaster wall body
    ctx.fillStyle = plaster;
    ctx.beginPath();
    ctx.rect(x, topY, w, wallH);
    ctx.fill();

    // Cel-shaded shadow side (right edge + under eaves)
    ctx.fillStyle = plasterShade;
    ctx.fillRect(x, topY, w, 18);
    ctx.fillRect(x + w * 0.74, topY, w * 0.26, wallH);
    ctx.strokeRect(x, topY, w, wallH);

    // Lower stone foundation plinth
    ctx.fillStyle = "#62586b";
    ctx.fillRect(x - 2, baseY - stoneH, w + 4, stoneH);
    ctx.fillStyle = "#413a4a";
    ctx.fillRect(x - 2, baseY - stoneH * 0.45, w + 4, stoneH * 0.45);
    ctx.strokeRect(x - 2, baseY - stoneH, w + 4, stoneH);

    // Half-timber dark oak beams
    ctx.strokeStyle = "#3a2214";
    ctx.lineWidth = 6.5;
    // Vertical posts
    [x + 3, x + w * 0.33, x + w * 0.67, x + w - 3].forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(bx, topY);
      ctx.lineTo(bx, baseY - stoneH);
      ctx.stroke();
    });
    // Horizontal cross-beam
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x + w, midY);
    ctx.stroke();
    // Diagonal timber braces
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 4, midY);
    ctx.lineTo(x + w * 0.32, topY + 6);
    ctx.moveTo(x + w - 4, midY);
    ctx.lineTo(x + w * 0.68, topY + 6);
    ctx.stroke();

    // Re-ink outer wall outline cleanly
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(x, topY, w, wallH);

    // Glowing mullioned windows (upper story)
    const winW = Math.min(30, w * 0.2);
    const winH = 34;
    this._drawMullionedWindow(ctx, x + w * 0.22 - winW * 0.5, topY + 24, winW, winH);
    this._drawMullionedWindow(ctx, x + w * 0.78 - winW * 0.5, topY + 24, winW, winH);
    if (!hasDoor) {
      this._drawMullionedWindow(ctx, cx - winW * 0.5, midY + 12, winW, 30);
    } else {
      // Cozy arched oak door
      const dw = 28;
      const dh = 42;
      const dx = cx - dw * 0.5;
      const dy = baseY - dh;
      ctx.fillStyle = "#4d2c19";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dx, baseY);
      ctx.lineTo(dx, dy + 14);
      ctx.arc(cx, dy + 14, dw * 0.5, Math.PI, 0);
      ctx.lineTo(dx + dw, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Door plank + brass knob
      ctx.strokeStyle = "#2b160c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, dy + 2);
      ctx.lineTo(cx, baseY);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(cx + 6, dy + 26, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Steep pitched roof with cel-shaded highlight plane
    const overhang = 14;
    ctx.fillStyle = roofColor;
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - overhang, topY + 6);
    ctx.lineTo(cx, topY - roofH);
    ctx.lineTo(x + w + overhang, topY + 6);
    ctx.closePath();
    ctx.fill();

    // Moonlit left roof cel highlight
    ctx.fillStyle = roofHighlight;
    ctx.beginPath();
    ctx.moveTo(x - overhang + 4, topY + 4);
    ctx.lineTo(cx, topY - roofH + 3);
    ctx.lineTo(cx - 4, topY + 4);
    ctx.closePath();
    ctx.fill();

    // Roof horizontal shingle strokes
    ctx.strokeStyle = "rgba(20, 12, 24, 0.35)";
    ctx.lineWidth = 1.5;
    for (let r = 1; r <= 4; r++) {
      const f = r / 5;
      const ry = topY - roofH * f + 6;
      const halfSpan = (w * 0.5 + overhang) * (1 - f);
      ctx.beginPath();
      ctx.moveTo(cx - halfSpan, ry);
      ctx.lineTo(cx + halfSpan, ry);
      ctx.stroke();
    }

    // Final crisp roof ink outline
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - overhang, topY + 6);
    ctx.lineTo(cx, topY - roofH);
    ctx.lineTo(x + w + overhang, topY + 6);
    ctx.closePath();
    ctx.stroke();

    // Warm golden ridge ornament
    ctx.fillStyle = "#f0c975";
    ctx.beginPath();
    ctx.arc(cx, topY - roofH, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawMullionedWindow(ctx, wx, wy, ww, wh) {
    const flicker = 0.9 + 0.1 * Math.sin(this.time * 2.8 + wx * 0.1);
    const cx = wx + ww * 0.5;
    const cy = wy + wh * 0.5;

    // Warm golden window halo spill onto plaster
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, ww * 1.9);
    halo.addColorStop(0, `rgba(255, 220, 120, ${(0.55 * flicker).toFixed(3)})`);
    halo.addColorStop(0.5, `rgba(251, 146, 60, ${(0.18 * flicker).toFixed(3)})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, ww * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Glowing leaded glass pane
    const glass = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glass.addColorStop(0, "#fff7cc");
    glass.addColorStop(0.55, "#fbbf24");
    glass.addColorStop(1, "#ea580c");
    ctx.fillStyle = glass;
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 3);
    ctx.fill();
    ctx.stroke();

    // Mullion lattice crossbars
    ctx.strokeStyle = "#3a2214";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, wy);
    ctx.lineTo(cx, wy + wh);
    ctx.moveTo(wx, cy);
    ctx.lineTo(wx + ww, cy);
    ctx.stroke();

    // Wooden sill ledge
    ctx.fillStyle = "#5c361e";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(wx - 3, wy + wh - 1, ww + 6, 5);
    ctx.strokeRect(wx - 3, wy + wh - 1, ww + 6, 5);
  }

  // ---------------------------------------------------------------------------
  // Central Shrine Focal Point (Head of the Curved Avenue)
  // ---------------------------------------------------------------------------

  _drawCentralShrine(ctx) {
    const sx = this.centerX;
    const baseY = this.horizonY + 34;
    const pulse = 0.85 + 0.15 * Math.sin(this.time * 2.5);

    ctx.save();
    ctx.translate(sx, baseY);

    // Radiant golden-cyan shrine sanctuary glow
    const glow = ctx.createRadialGradient(0, -54, 10, 0, -54, 150);
    glow.addColorStop(0, `rgba(255, 226, 138, ${(0.34 * pulse).toFixed(3)})`);
    glow.addColorStop(0.5, `rgba(125, 211, 252, ${(0.18 * pulse).toFixed(3)})`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -54, 150, 0, Math.PI * 2);
    ctx.fill();

    // Stone stepped dais
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;
    ctx.fillStyle = "#584f66";
    ctx.beginPath();
    ctx.roundRect(-88, -6, 176, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6e647d";
    ctx.beginPath();
    ctx.roundRect(-68, -16, 136, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Twin carved stone sanctuary pillars
    [-46, 46].forEach((px) => {
      ctx.fillStyle = "#7c728a";
      ctx.beginPath();
      ctx.roundRect(px - 10, -104, 20, 90, 3);
      ctx.fill();
      ctx.stroke();

      // Cel-shaded pillar highlight edge
      ctx.fillStyle = "rgba(255, 236, 195, 0.3)";
      ctx.fillRect(px - 7, -102, 6, 84);

      // Hanging golden shrine lanterns on outer brackets
      const lx = px + (px < 0 ? -18 : 18);
      const ly = -72;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, -82);
      ctx.lineTo(lx, -82);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      const lh = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 34 * pulse);
      lh.addColorStop(0, "rgba(254, 240, 138, 0.72)");
      lh.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lh;
      ctx.beginPath();
      ctx.arc(lx, ly + 8, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(lx - 6, ly, 12, 16, 4);
      ctx.fill();
      ctx.stroke();
    });

    // Floating sacred shrine crystal inside the arch
    const crystalY = -58 + Math.sin(this.time * 2.2) * 5;
    ctx.fillStyle = "#bae6fd";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = "rgba(56, 189, 248, 0.85)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(0, crystalY - 22);
    ctx.lineTo(14, crystalY);
    ctx.lineTo(0, crystalY + 22);
    ctx.lineTo(-14, crystalY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Cel facet highlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, crystalY - 19);
    ctx.lineTo(-10, crystalY - 1);
    ctx.lineTo(0, crystalY + 4);
    ctx.closePath();
    ctx.fill();

    // Ornate curved shrine lintel roof
    ctx.fillStyle = "#3f2e56";
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-78, -98);
    ctx.quadraticCurveTo(0, -124, 78, -98);
    ctx.lineTo(66, -86);
    ctx.quadraticCurveTo(0, -104, -66, -86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden shrine trim crest
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-64, -95);
    ctx.quadraticCurveTo(0, -114, 64, -95);
    ctx.stroke();

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Central Glowing Rune Circle, Cauldrons, Lamps & String Lights
  // ---------------------------------------------------------------------------

  _drawRuneCircle(ctx) {
    const pulse = 0.88 + 0.12 * Math.sin(this.time * 2.2);
    const rx = Math.min(this.width * 0.21, 228);
    const ry = rx * 0.34;

    ctx.save();
    ctx.translate(this.centerX, this.runeY);

    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, rx * 1.35);
    aura.addColorStop(0, `rgba(255, 220, 128, ${(0.22 * pulse).toFixed(3)})`);
    aura.addColorStop(0.5, `rgba(56, 189, 248, ${(0.18 * pulse).toFixed(3)})`);
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.scale(1, 0.42);
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(this.centerX, this.runeY);
    ctx.scale(1, ry / rx);

    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.78 * pulse).toFixed(3)})`;
    ctx.shadowColor = "rgba(56, 189, 248, 0.9)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(253, 224, 155, ${(0.7 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(this.time * 0.28);
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.64 * pulse).toFixed(3)})`;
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

    const glyphs = ["ᚱ", "ᛟ", "ᚲ", "ᛉ", "ᚹ", "ᛞ", "ᚨ", "ᛊ"];
    ctx.font = `900 ${Math.round(rx * 0.14)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(254, 249, 195, ${(0.88 * pulse).toFixed(3)})`;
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

      const glow = ctx.createRadialGradient(0, 18, 6, 0, 18, 86);
      glow.addColorStop(0, c.glow);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 18, 86, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inked cast-iron legs
      ctx.fillStyle = "#1f2937";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-26, 16, 10, 18);
      ctx.strokeRect(-26, 16, 10, 18);
      ctx.fillRect(16, 16, 10, 18);
      ctx.strokeRect(16, 16, 10, 18);

      // Cel-shaded iron pot belly
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(0, 4, 34, 0, Math.PI * 2);
      ctx.fill();

      // Hard shadow crescent
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(5, 8, 29, -0.3, Math.PI * 0.85);
      ctx.fill();

      // Crisp specular highlight arc
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.beginPath();
      ctx.ellipse(-14, -2, 8, 13, 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Outer ink outline
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 4, 34, 0, Math.PI * 2);
      ctx.stroke();

      // Rim
      ctx.fillStyle = "#3f3f46";
      ctx.beginPath();
      ctx.ellipse(0, -18, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bubbling magical brew surface
      ctx.fillStyle = c.midColor;
      ctx.beginPath();
      ctx.ellipse(0, -18, 25, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(-3, -19, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const b of c.bubbles) {
        const bx = b.ox + Math.sin(this.time * 3 + b.wobble) * 7;
        const by = -20 - b.progress * 64;
        const alpha = (1 - b.progress) * 0.9;
        const br = b.r * (1 - b.progress * 0.45);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = c.color;
        ctx.strokeStyle = this.ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(bx - br * 0.28, by - br * 0.28, Math.max(1, br * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  _drawStreetLamps(ctx) {
    for (const lamp of this.lamps) {
      const flicker =
        0.88 +
        0.08 * Math.sin(this.time * 8.5 + lamp.phase) +
        0.04 * Math.cos(this.time * 16.1 + lamp.phase * 1.4);

      ctx.save();
      ctx.translate(lamp.x, lamp.y);
      ctx.scale(lamp.scale, lamp.scale);

      // Rich warm golden ground lantern light pool
      const pool = ctx.createRadialGradient(18, 14, 6, 18, 14, 132);
      pool.addColorStop(0, `rgba(255, 214, 112, ${(0.42 * flicker).toFixed(3)})`);
      pool.addColorStop(0.45, `rgba(251, 146, 60, ${(0.18 * flicker).toFixed(3)})`);
      pool.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(18, 14, 132, 38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iron post with crisp ink outline
      ctx.fillStyle = "#2b2430";
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-4.5, -108, 9, 120);
      ctx.strokeRect(-4.5, -108, 9, 120);
      ctx.fillRect(-11, 6, 22, 10);
      ctx.strokeRect(-11, 6, 22, 10);

      // Curved bracket
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(0, -100);
      ctx.quadraticCurveTo(14, -118, 22, -104);
      ctx.stroke();
      ctx.strokeStyle = "#3f3646";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Lantern halo
      const lx = 22;
      const ly = -92;
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 68 * flicker);
      halo.addColorStop(0, `rgba(255, 243, 176, ${(0.92 * flicker).toFixed(3)})`);
      halo.addColorStop(0.38, `rgba(251, 146, 60, ${(0.34 * flicker).toFixed(3)})`);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, 68 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Lantern glass & inked cap
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(1, 0.96 * flicker).toFixed(2)})`;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(lx - 7.5, ly - 9, 15, 19, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#2b2430";
      ctx.beginPath();
      ctx.moveTo(lx - 11, ly - 9);
      ctx.lineTo(lx, ly - 18);
      ctx.lineTo(lx + 11, ly - 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(lx - 9, ly + 9, 18, 4.5);
      ctx.strokeRect(lx - 9, ly + 9, 18, 4.5);

      ctx.restore();
    }
  }

  _drawStringLights(ctx) {
    ctx.save();
    for (const line of this.stringLines) {
      const sway = Math.sin(this.time * 1.15 + line.phase) * 9;
      const cx = (line.x1 + line.x2) * 0.5;
      const cy = (line.y1 + line.y2) * 0.5 + line.sag + sway;

      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.quadraticCurveTo(cx, cy, line.x2, line.y2);
      ctx.stroke();

      const palette = ["#ffe066", "#ffb703", "#fde68a", "#fca5a5", "#d8b4fe"];
      for (let i = 1; i < line.count; i++) {
        const t = i / line.count;
        const inv = 1 - t;
        const bx = inv * inv * line.x1 + 2 * inv * t * cx + t * t * line.x2;
        const by = inv * inv * line.y1 + 2 * inv * t * cy + t * t * line.y2 + 6;
        const bulbColor = palette[i % palette.length];
        const glowPulse = 0.85 + 0.15 * Math.sin(this.time * 3.1 + i * 1.3 + line.phase);

        const g = ctx.createRadialGradient(bx, by, 1, bx, by, 26 * glowPulse);
        g.addColorStop(0, bulbColor);
        g.addColorStop(0.45, "rgba(255, 209, 102, 0.3)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, 26 * glowPulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fffbeb";
        ctx.strokeStyle = this.ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawFireflies(ctx) {
    ctx.save();
    for (const f of this.fireflies) {
      const pulse = 0.32 + 0.68 * Math.pow(0.5 + 0.5 * Math.sin(this.time * f.speed + f.phase), 2);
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
      ctx.arc(f.x, f.y, f.r * 0.78, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.MarketWorld = MarketWorld;
