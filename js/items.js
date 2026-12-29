/**
 * Goblin Market — Magical Trading Items & Crisp Vector Badge Renderer
 * Defines all 10 core trading items with rich fantasy colors, glow effects,
 * and custom high-contrast vector canvas artwork (`drawItemIcon` + `drawItemBadge`)
 * so items look razor-sharp at any size (inventory slots, medallions, trade bubbles).
 */

const MARKET_ITEMS = {
  herb: {
    id: "herb",
    name: "Moonleaf Herb",
    icon: "🌿",
    color: "#34d399",
    accent: "#bbf7d0",
    bgColor: "#0a2a1d",
    glow: "rgba(52, 211, 153, 0.85)",
    glowIntensity: 1.05,
    tier: 1,
    baseValue: 15,
  },
  mushroom: {
    id: "mushroom",
    name: "Gloomcap Mushroom",
    icon: "🍄",
    color: "#e879f9",
    accent: "#fae8ff",
    bgColor: "#2e1042",
    glow: "rgba(232, 121, 249, 0.88)",
    glowIntensity: 1.1,
    tier: 1,
    baseValue: 18,
  },
  potion: {
    id: "potion",
    name: "Crimson Potion",
    icon: "🧪",
    color: "#ff4d6d",
    accent: "#ffc2d1",
    bgColor: "#380b19",
    glow: "rgba(255, 77, 109, 0.9)",
    glowIntensity: 1.2,
    tier: 2,
    baseValue: 32,
  },
  ember: {
    id: "ember",
    name: "Hearth Ember",
    icon: "🔥",
    color: "#ff8c24",
    accent: "#fff0a6",
    bgColor: "#3b1506",
    glow: "rgba(255, 140, 36, 0.92)",
    glowIntensity: 1.28,
    tier: 2,
    baseValue: 36,
  },
  skull: {
    id: "skull",
    name: "Bone Skull",
    icon: "💀",
    color: "#f1f5f9",
    accent: "#94a3b8",
    bgColor: "#1b202c",
    glow: "rgba(226, 232, 240, 0.78)",
    glowIntensity: 1.0,
    tier: 2,
    baseValue: 40,
  },
  gear: {
    id: "gear",
    name: "Clockwork Gear",
    icon: "⚙️",
    color: "#fbbf24",
    accent: "#fef3c7",
    bgColor: "#301e06",
    glow: "rgba(251, 191, 36, 0.88)",
    glowIntensity: 1.1,
    tier: 3,
    baseValue: 55,
  },
  rune: {
    id: "rune",
    name: "Elder Rune",
    icon: "ᚱ",
    color: "#38bdf8",
    accent: "#e0f2fe",
    bgColor: "#0a2540",
    glow: "rgba(56, 189, 248, 0.92)",
    glowIntensity: 1.32,
    tier: 3,
    baseValue: 68,
  },
  voidshard: {
    id: "voidshard",
    name: "Void Shard",
    icon: "◆",
    color: "#a78bfa",
    accent: "#ede9fe",
    bgColor: "#1b0d3b",
    glow: "rgba(139, 92, 246, 0.96)",
    glowIntensity: 1.45,
    tier: 4,
    baseValue: 95,
  },
  key: {
    id: "key",
    name: "Brass Market Key",
    icon: "🗝️",
    color: "#fde047",
    accent: "#fef9c3",
    bgColor: "#332205",
    glow: "rgba(253, 224, 71, 0.9)",
    glowIntensity: 1.22,
    tier: 4,
    baseValue: 110,
  },
  amulet: {
    id: "amulet",
    name: "Astral Amulet",
    icon: "🧿",
    color: "#2dd4bf",
    accent: "#ccfbf1",
    bgColor: "#072f2c",
    glow: "rgba(45, 212, 191, 0.95)",
    glowIntensity: 1.4,
    tier: 5,
    baseValue: 160,
  },
};

const MARKET_ITEM_LIST = Object.values(MARKET_ITEMS);

/** Resolve an item object from either an item ID string or item object. */
function getItem(itemOrId) {
  if (!itemOrId) return null;
  if (typeof itemOrId === "string") {
    return MARKET_ITEMS[itemOrId.toLowerCase()] || null;
  }
  return itemOrId;
}

/**
 * Draw crisp custom vector artwork for a trading item centered at (0, 0).
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} id - Item key
 * @param {number} s - Half-size / drawing radius
 */
function drawItemIcon(ctx, id, s) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (id) {
    case "herb": {
      // Stem
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = Math.max(2, s * 0.14);
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, s * 0.62);
      ctx.quadraticCurveTo(0, s * 0.05, s * 0.5, -s * 0.58);
      ctx.stroke();

      const drawLeaf = (lx, ly, angle, rx, ry, c1, c2) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(angle);
        const lg = ctx.createLinearGradient(-rx, 0, rx, 0);
        lg.addColorStop(0, c1);
        lg.addColorStop(1, c2);
        ctx.fillStyle = lg;
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = Math.max(1.2, s * 0.07);
        ctx.beginPath();
        ctx.moveTo(-rx, 0);
        ctx.quadraticCurveTo(0, -ry, rx, 0);
        ctx.quadraticCurveTo(0, ry, -rx, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bright vein
        ctx.strokeStyle = "#dcfce7";
        ctx.lineWidth = Math.max(0.8, s * 0.05);
        ctx.beginPath();
        ctx.moveTo(-rx * 0.65, 0);
        ctx.lineTo(rx * 0.62, 0);
        ctx.stroke();
        ctx.restore();
      };

      drawLeaf(-s * 0.25, s * 0.12, -1.05, s * 0.42, s * 0.28, "#10b981", "#86efac");
      drawLeaf(s * 0.22, s * 0.04, 0.35, s * 0.44, s * 0.28, "#059669", "#4ade80");
      drawLeaf(s * 0.32, -s * 0.4, -0.78, s * 0.42, s * 0.25, "#34d399", "#bbf7d0");
      break;
    }

    case "mushroom": {
      // Cream stem
      const stemGrad = ctx.createLinearGradient(-s * 0.25, 0, s * 0.25, 0);
      stemGrad.addColorStop(0, "#cbd5e1");
      stemGrad.addColorStop(0.5, "#fffbeb");
      stemGrad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = stemGrad;
      ctx.strokeStyle = "#3b0764";
      ctx.lineWidth = Math.max(1.2, s * 0.08);
      ctx.beginPath();
      ctx.roundRect(-s * 0.24, s * 0.02, s * 0.48, s * 0.64, s * 0.16);
      ctx.fill();
      ctx.stroke();

      // Vibrant glowing violet-magenta cap
      const capGrad = ctx.createRadialGradient(-s * 0.2, -s * 0.35, s * 0.08, 0, -s * 0.08, s * 0.85);
      capGrad.addColorStop(0, "#f5d0fe");
      capGrad.addColorStop(0.35, "#e879f9");
      capGrad.addColorStop(0.75, "#9333ea");
      capGrad.addColorStop(1, "#581c87");
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(0, s * 0.06, s * 0.72, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, s * 0.26, -s * 0.72, s * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous spots
      ctx.fillStyle = "#fae8ff";
      [
        [-s * 0.32, -s * 0.2, s * 0.13],
        [s * 0.26, -s * 0.24, s * 0.15],
        [-s * 0.02, -s * 0.44, s * 0.11],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case "potion": {
      // Cork stopper
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      ctx.roundRect(-s * 0.18, -s * 0.78, s * 0.36, s * 0.24, s * 0.06);
      ctx.fill();
      ctx.stroke();

      // Glass bottle neck
      ctx.fillStyle = "rgba(224, 242, 254, 0.35)";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      ctx.roundRect(-s * 0.22, -s * 0.56, s * 0.44, s * 0.26, s * 0.05);
      ctx.fill();
      ctx.stroke();

      // Round glass bulb
      ctx.fillStyle = "rgba(255, 228, 230, 0.22)";
      ctx.beginPath();
      ctx.arc(0, s * 0.14, s * 0.58, 0, Math.PI * 2);
      ctx.fill();

      // Glowing ruby liquid inside
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, s * 0.14, s * 0.51, 0, Math.PI * 2);
      ctx.clip();
      const liq = ctx.createRadialGradient(-s * 0.15, s * 0.05, s * 0.08, 0, s * 0.25, s * 0.65);
      liq.addColorStop(0, "#fecdd3");
      liq.addColorStop(0.35, "#ff4d6d");
      liq.addColorStop(1, "#9f1239");
      ctx.fillStyle = liq;
      ctx.fillRect(-s * 0.6, -s * 0.04, s * 1.2, s * 0.8);
      // Liquid meniscus highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.02, s * 0.48, s * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp glass rim
      ctx.strokeStyle = "#fff1f2";
      ctx.lineWidth = Math.max(1.3, s * 0.08);
      ctx.beginPath();
      ctx.arc(0, s * 0.14, s * 0.58, 0, Math.PI * 2);
      ctx.stroke();

      // Glass curved reflection
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = Math.max(1.2, s * 0.09);
      ctx.beginPath();
      ctx.arc(0, s * 0.14, s * 0.4, Math.PI * 1.12, Math.PI * 1.48);
      ctx.stroke();
      break;
    }

    case "ember": {
      // Outer flame
      const outer = ctx.createLinearGradient(0, -s * 0.78, 0, s * 0.72);
      outer.addColorStop(0, "#fde047");
      outer.addColorStop(0.42, "#fb923c");
      outer.addColorStop(1, "#dc2626");
      ctx.fillStyle = outer;
      ctx.strokeStyle = "#450a0a";
      ctx.lineWidth = Math.max(1.2, s * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.bezierCurveTo(s * 0.35, -s * 0.38, s * 0.68, -s * 0.05, s * 0.54, s * 0.36);
      ctx.arc(0, s * 0.24, s * 0.55, 0.22, Math.PI - 0.22);
      ctx.bezierCurveTo(-s * 0.68, -s * 0.05, -s * 0.32, -s * 0.35, 0, -s * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner blazing core
      const inner = ctx.createLinearGradient(0, -s * 0.22, 0, s * 0.62);
      inner.addColorStop(0, "#ffffff");
      inner.addColorStop(0.55, "#fef08a");
      inner.addColorStop(1, "#fb923c");
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.26);
      ctx.bezierCurveTo(s * 0.28, s * 0.05, s * 0.36, s * 0.34, s * 0.22, s * 0.52);
      ctx.quadraticCurveTo(0, s * 0.68, -s * 0.22, s * 0.52);
      ctx.bezierCurveTo(-s * 0.36, s * 0.34, -s * 0.28, s * 0.05, 0, -s * 0.26);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "skull": {
      const bone = ctx.createRadialGradient(-s * 0.18, -s * 0.26, s * 0.1, 0, 0, s * 0.8);
      bone.addColorStop(0, "#ffffff");
      bone.addColorStop(0.65, "#e2e8f0");
      bone.addColorStop(1, "#94a3b8");
      ctx.fillStyle = bone;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = Math.max(1.4, s * 0.08);

      // Cranium + jaw
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.56, Math.PI * 0.82, Math.PI * 2.18);
      ctx.lineTo(s * 0.32, s * 0.56);
      ctx.lineTo(-s * 0.32, s * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye sockets
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.06, s * 0.16, s * 0.19, -0.1, 0, Math.PI * 2);
      ctx.ellipse(s * 0.22, -s * 0.06, s * 0.16, s * 0.19, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Tiny ghostly eye pinpoints
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.06, s * 0.055, 0, Math.PI * 2);
      ctx.arc(s * 0.22, -s * 0.06, s * 0.055, 0, Math.PI * 2);
      ctx.fill();

      // Nose triangle
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.moveTo(0, s * 0.1);
      ctx.lineTo(s * 0.09, s * 0.26);
      ctx.lineTo(-s * 0.09, s * 0.26);
      ctx.closePath();
      ctx.fill();

      // Teeth notches
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = Math.max(1, s * 0.065);
      [-s * 0.13, 0, s * 0.13].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, s * 0.4);
        ctx.lineTo(tx, s * 0.56);
        ctx.stroke();
      });
      break;
    }

    case "gear": {
      const teeth = 8;
      const outerR = s * 0.72;
      const innerR = s * 0.52;
      const brass = ctx.createRadialGradient(-s * 0.2, -s * 0.22, s * 0.1, 0, 0, outerR);
      brass.addColorStop(0, "#fef08a");
      brass.addColorStop(0.5, "#f59e0b");
      brass.addColorStop(1, "#b45309");

      ctx.fillStyle = brass;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = ((i + 0.28) / teeth) * Math.PI * 2;
        const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
        const a3 = ((i + 0.78) / teeth) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner recessed ring
      ctx.fillStyle = "#3b2307";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = Math.max(1, s * 0.06);
      ctx.stroke();
      break;
    }

    case "rune": {
      // Engraved slate tablet
      const stone = ctx.createLinearGradient(-s * 0.5, -s * 0.7, s * 0.5, s * 0.7);
      stone.addColorStop(0, "#1e3a5f");
      stone.addColorStop(1, "#0f172a");
      ctx.fillStyle = stone;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = Math.max(1.4, s * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.76);
      ctx.lineTo(s * 0.56, -s * 0.34);
      ctx.lineTo(s * 0.48, s * 0.58);
      ctx.lineTo(0, s * 0.74);
      ctx.lineTo(-s * 0.48, s * 0.58);
      ctx.lineTo(-s * 0.56, -s * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Raido rune glyph
      ctx.strokeStyle = "#e0f2fe";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.lineWidth = Math.max(2, s * 0.14);
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, -s * 0.44);
      ctx.lineTo(-s * 0.16, s * 0.44);
      ctx.moveTo(-s * 0.16, -s * 0.42);
      ctx.lineTo(s * 0.24, -s * 0.14);
      ctx.lineTo(-s * 0.16, s * 0.04);
      ctx.lineTo(s * 0.26, s * 0.42);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }

    case "voidshard": {
      // Faceted arcane crystal
      const leftFace = ctx.createLinearGradient(-s * 0.45, -s * 0.7, 0, s * 0.7);
      leftFace.addColorStop(0, "#ede9fe");
      leftFace.addColorStop(0.45, "#a78bfa");
      leftFace.addColorStop(1, "#4c1d95");

      const rightFace = ctx.createLinearGradient(0, -s * 0.7, s * 0.45, s * 0.7);
      rightFace.addColorStop(0, "#c4b5fd");
      rightFace.addColorStop(0.5, "#6d28d9");
      rightFace.addColorStop(1, "#2e1065");

      // Left facet
      ctx.fillStyle = leftFace;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(-s * 0.52, -s * 0.04);
      ctx.lineTo(0, s * 0.78);
      ctx.lineTo(0, -s * 0.04);
      ctx.closePath();
      ctx.fill();

      // Right facet
      ctx.fillStyle = rightFace;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.52, -s * 0.04);
      ctx.lineTo(0, s * 0.78);
      ctx.lineTo(0, -s * 0.04);
      ctx.closePath();
      ctx.fill();

      // Crisp crystal outline
      ctx.strokeStyle = "#f5f3ff";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.52, -s * 0.04);
      ctx.lineTo(0, s * 0.78);
      ctx.lineTo(-s * 0.52, -s * 0.04);
      ctx.closePath();
      ctx.stroke();

      // Center bright seam
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = Math.max(1, s * 0.055);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.lineTo(0, s * 0.76);
      ctx.stroke();
      break;
    }

    case "key": {
      ctx.rotate(-0.65);
      const gold = ctx.createLinearGradient(-s * 0.7, -s * 0.2, s * 0.7, s * 0.2);
      gold.addColorStop(0, "#fef9c3");
      gold.addColorStop(0.5, "#facc15");
      gold.addColorStop(1, "#ca8a04");

      // Key shaft & teeth
      ctx.fillStyle = gold;
      ctx.strokeStyle = "#422006";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      ctx.roundRect(-s * 0.14, -s * 0.11, s * 0.88, s * 0.22, s * 0.08);
      ctx.fill();
      ctx.stroke();

      // Teeth
      ctx.fillRect(s * 0.42, s * 0.09, s * 0.12, s * 0.26);
      ctx.strokeRect(s * 0.42, s * 0.09, s * 0.12, s * 0.26);
      ctx.fillRect(s * 0.6, s * 0.09, s * 0.12, s * 0.2);
      ctx.strokeRect(s * 0.6, s * 0.09, s * 0.12, s * 0.2);

      // Ornate bow ring
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#2d2107";
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "amulet": {
      // Top bail loop
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = Math.max(1.6, s * 0.1);
      ctx.beginPath();
      ctx.arc(0, -s * 0.62, s * 0.16, 0, Math.PI * 2);
      ctx.stroke();

      // Golden ornate setting
      const frame = ctx.createRadialGradient(-s * 0.2, -s * 0.1, s * 0.1, 0, s * 0.08, s * 0.62);
      frame.addColorStop(0, "#fef9c3");
      frame.addColorStop(0.55, "#f59e0b");
      frame.addColorStop(1, "#92400e");
      ctx.fillStyle = frame;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vivid turquoise astral gem
      const gem = ctx.createRadialGradient(-s * 0.14, -s * 0.08, s * 0.05, 0, s * 0.08, s * 0.42);
      gem.addColorStop(0, "#ffffff");
      gem.addColorStop(0.32, "#5eead4");
      gem.addColorStop(0.75, "#0d9488");
      gem.addColorStop(1, "#134e4a");
      ctx.fillStyle = gem;
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Crisp 4-point astral star glint
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      const gy = s * 0.08;
      ctx.moveTo(0, gy - s * 0.26);
      ctx.lineTo(s * 0.06, gy - s * 0.06);
      ctx.lineTo(s * 0.26, gy);
      ctx.lineTo(s * 0.06, gy + s * 0.06);
      ctx.lineTo(0, gy + s * 0.26);
      ctx.lineTo(-s * 0.06, gy + s * 0.06);
      ctx.lineTo(-s * 0.26, gy);
      ctx.lineTo(-s * 0.06, gy - s * 0.06);
      ctx.closePath();
      ctx.fill();
      break;
    }

    default: {
      ctx.fillStyle = "#f5e6c8";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Render a glowing RPG medallion badge for a trading item onto a 2D canvas.
 */
function drawItemBadge(ctx, itemOrId, x, y, radius = 24, options = {}) {
  const item = getItem(itemOrId);
  if (!ctx || !item) return;

  const {
    time = 0,
    pulse = true,
    alpha = 1,
    count = null,
    selected = false,
    showLabel = false,
  } = options;

  const pulseFactor = pulse ? 0.93 + Math.sin(time * 3.4 + x * 0.04) * 0.07 : 1;
  const glowRadius = radius * (1.42 + 0.18 * item.glowIntensity) * pulseFactor;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  // 1. Vivid radial outer glow aura
  const aura = ctx.createRadialGradient(0, 0, radius * 0.45, 0, 0, glowRadius);
  aura.addColorStop(0, item.glow);
  aura.addColorStop(0.5, item.glow.replace(/[\d.]+\)$/, "0.26)"));
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2. High-contrast medallion base disc
  ctx.save();
  ctx.shadowColor = item.glow;
  ctx.shadowBlur = 14 * item.glowIntensity * pulseFactor;
  const bodyGrad = ctx.createRadialGradient(
    -radius * 0.25,
    -radius * 0.28,
    radius * 0.1,
    0,
    0,
    radius
  );
  bodyGrad.addColorStop(0, item.bgColor);
  bodyGrad.addColorStop(0.78, "#0f0914");
  bodyGrad.addColorStop(1, "#07040a");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Bright metallic/item rim + crisp inner accent ring
  ctx.lineWidth = Math.max(2, radius * 0.12);
  ctx.strokeStyle = selected ? "#ffd166" : item.color;
  ctx.beginPath();
  ctx.arc(0, 0, radius - ctx.lineWidth * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = Math.max(0.8, radius * 0.045);
  ctx.strokeStyle = item.accent || "rgba(255, 248, 220, 0.55)";
  ctx.globalAlpha = alpha * 0.55;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = alpha;

  // 4. Optional gold selection ring
  if (selected) {
    ctx.lineWidth = Math.max(2, radius * 0.09);
    ctx.strokeStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(0, 0, radius + radius * 0.16, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5. Crisp custom vector item illustration
  drawItemIcon(ctx, item.id, radius * 0.68);

  // 6. Optional stack count pill (bottom-right)
  if (count !== null && count !== undefined) {
    const pillR = Math.max(7.5, radius * 0.36);
    const px = radius * 0.68;
    const py = radius * 0.68;

    ctx.fillStyle = "#1a0f08";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, pillR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff3b0";
    ctx.font = `800 ${Math.round(pillR * 1.18)}px "Nunito", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(count), px, py + 0.5);
  }

  // 7. Optional item name label
  if (showLabel) {
    ctx.font = `700 ${Math.max(10, Math.round(radius * 0.42))}px "Nunito", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fef3c7";
    ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
    ctx.shadowBlur = 4;
    ctx.fillText(item.name, 0, radius + Math.max(12, radius * 0.48));
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

window.MARKET_ITEMS = MARKET_ITEMS;
window.MARKET_ITEM_LIST = MARKET_ITEM_LIST;
window.getItem = getItem;
window.drawItemIcon = drawItemIcon;
window.drawItemBadge = drawItemBadge;
