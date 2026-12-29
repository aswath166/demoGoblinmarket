/**
 * Goblin Market — Magical Trading Items & Anime Cel-Shaded Vector Renderer
 * Defines all 10 core trading items with rich fantasy colors, glow effects,
 * and custom crisp dark-inked (`#140c18`) anime cel-shaded vector canvas art
 * (`drawItemIcon` + `drawItemBadge`) for stalls, trade bubbles, and badges.
 */

const ITEM_INK = "#140c18";

const MARKET_ITEMS = {
  herb: {
    id: "herb",
    name: "Leaf Blades",
    icon: "🌿",
    color: "#34d399",
    accent: "#bbf7d0",
    bgColor: "#0a2a1d",
    glow: "rgba(52, 211, 153, 0.88)",
    glowIntensity: 1.08,
    tier: 1,
    baseValue: 15,
  },
  mushroom: {
    id: "mushroom",
    name: "Purple Spotted Mushroom",
    icon: "🍄",
    color: "#c084fc",
    accent: "#f3e8ff",
    bgColor: "#281040",
    glow: "rgba(192, 132, 252, 0.9)",
    glowIntensity: 1.12,
    tier: 1,
    baseValue: 18,
  },
  potion: {
    id: "potion",
    name: "Cyan Potion",
    icon: "🧪",
    color: "#22d3ee",
    accent: "#cffafe",
    bgColor: "#082f3a",
    glow: "rgba(34, 211, 238, 0.92)",
    glowIntensity: 1.24,
    tier: 2,
    baseValue: 32,
  },
  ember: {
    id: "ember",
    name: "Fiery Ember",
    icon: "🔥",
    color: "#ff8c24",
    accent: "#fef08a",
    bgColor: "#3b1506",
    glow: "rgba(255, 140, 36, 0.94)",
    glowIntensity: 1.3,
    tier: 2,
    baseValue: 36,
  },
  skull: {
    id: "skull",
    name: "Bone Skull",
    icon: "💀",
    color: "#f1f5f9",
    accent: "#cbd5e1",
    bgColor: "#1b202c",
    glow: "rgba(226, 232, 240, 0.82)",
    glowIntensity: 1.02,
    tier: 2,
    baseValue: 40,
  },
  gear: {
    id: "gear",
    name: "Brass Cog",
    icon: "⚙️",
    color: "#fbbf24",
    accent: "#fef3c7",
    bgColor: "#301e06",
    glow: "rgba(251, 191, 36, 0.9)",
    glowIntensity: 1.12,
    tier: 3,
    baseValue: 55,
  },
  rune: {
    id: "rune",
    name: "Blue Rune Crystal",
    icon: "ᚱ",
    color: "#38bdf8",
    accent: "#e0f2fe",
    bgColor: "#0a2540",
    glow: "rgba(56, 189, 248, 0.94)",
    glowIntensity: 1.34,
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
    name: "Golden Astral Key",
    icon: "🗝️",
    color: "#fde047",
    accent: "#fef9c3",
    bgColor: "#332205",
    glow: "rgba(253, 224, 71, 0.92)",
    glowIntensity: 1.26,
    tier: 4,
    baseValue: 110,
  },
  amulet: {
    id: "amulet",
    name: "Starlight Amulet",
    icon: "🧿",
    color: "#2dd4bf",
    accent: "#ccfbf1",
    bgColor: "#072f2c",
    glow: "rgba(45, 212, 191, 0.96)",
    glowIntensity: 1.42,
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
 * Helper: tiny 4-point anime sparkle glint.
 */
function _drawSparkle(ctx, x, y, r, color = "#ffffff") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.28, y - r * 0.28);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.28, y + r * 0.28);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.28, y + r * 0.28);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.28, y - r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw crisp custom anime cel-shaded vector artwork for a trading item
 * centered at (0, 0). Uses `#140c18` dark ink outlines and two-tone cel bands.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} id - Item key
 * @param {number} s - Half-size / drawing radius
 */
function drawItemIcon(ctx, id, s) {
  const inkW = Math.max(1.6, s * 0.095);
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = ITEM_INK;

  switch (id) {
    // 1. Leaf Blades (sharp twin/triple cel-shaded emerald blades)
    case "herb": {
      const drawBlade = (lx, ly, angle, len, wid, baseCol, shadeCol, hiCol) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(angle);

        // Main leaf blade silhouette
        ctx.fillStyle = baseCol;
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, 0);
        ctx.quadraticCurveTo(-len * 0.05, -wid, len * 0.55, 0);
        ctx.quadraticCurveTo(-len * 0.05, wid * 0.92, -len * 0.45, 0);
        ctx.closePath();
        ctx.fill();

        // Lower cel shadow band
        ctx.fillStyle = shadeCol;
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, 0);
        ctx.quadraticCurveTo(-len * 0.05, wid * 0.92, len * 0.55, 0);
        ctx.lineTo(len * 0.22, wid * 0.06);
        ctx.lineTo(-len * 0.45, 0);
        ctx.closePath();
        ctx.fill();

        // Upper cel specular slash
        ctx.fillStyle = hiCol;
        ctx.beginPath();
        ctx.ellipse(-len * 0.02, -wid * 0.28, len * 0.28, wid * 0.16, -0.08, 0, Math.PI * 2);
        ctx.fill();

        // Crisp dark ink outline
        ctx.strokeStyle = ITEM_INK;
        ctx.lineWidth = inkW;
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, 0);
        ctx.quadraticCurveTo(-len * 0.05, -wid, len * 0.55, 0);
        ctx.quadraticCurveTo(-len * 0.05, wid * 0.92, -len * 0.45, 0);
        ctx.closePath();
        ctx.stroke();

        // Bright central leaf vein
        ctx.strokeStyle = "#ecfdf5";
        ctx.lineWidth = Math.max(0.9, s * 0.05);
        ctx.beginPath();
        ctx.moveTo(-len * 0.36, 0);
        ctx.lineTo(len * 0.36, 0);
        ctx.stroke();

        ctx.restore();
      };

      // Curved stem
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW * 1.45;
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, s * 0.65);
      ctx.quadraticCurveTo(-s * 0.05, s * 0.1, s * 0.08, -s * 0.15);
      ctx.stroke();

      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = Math.max(1.2, s * 0.075);
      ctx.stroke();

      drawBlade(-s * 0.28, s * 0.08, -1.92, s * 0.95, s * 0.34, "#10b981", "#047857", "#86efac");
      drawBlade(s * 0.28, s * 0.12, -0.45, s * 0.98, s * 0.35, "#34d399", "#059669", "#bbf7d0");
      drawBlade(s * 0.04, -s * 0.26, -1.18, s * 1.08, s * 0.36, "#4ade80", "#16a34a", "#dcfce7");
      _drawSparkle(ctx, s * 0.4, -s * 0.48, s * 0.16, "#dcfce7");
      break;
    }

    // 2. Purple Spotted Mushroom
    case "mushroom": {
      // Plump cel-shaded stem
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.roundRect(-s * 0.26, s * 0.02, s * 0.52, s * 0.66, s * 0.18);
      ctx.fill();

      // Stem right-side cel shadow band
      ctx.fillStyle = "#d6c3a5";
      ctx.beginPath();
      ctx.roundRect(s * 0.02, s * 0.04, s * 0.22, s * 0.62, [0, s * 0.16, s * 0.16, 0]);
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(-s * 0.26, s * 0.02, s * 0.52, s * 0.66, s * 0.18);
      ctx.stroke();

      // Under-cap gill crescent
      ctx.fillStyle = "#4c1d95";
      ctx.beginPath();
      ctx.ellipse(0, s * 0.08, s * 0.68, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vibrant purple mushroom cap
      ctx.fillStyle = "#9333ea";
      ctx.beginPath();
      ctx.arc(0, s * 0.06, s * 0.72, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, s * 0.22, -s * 0.72, s * 0.06);
      ctx.closePath();
      ctx.fill();

      // Right-side deep violet cel shadow
      ctx.fillStyle = "#6b21a8";
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.65);
      ctx.arc(0, s * 0.06, s * 0.71, -Math.PI * 0.45, 0);
      ctx.quadraticCurveTo(s * 0.35, s * 0.16, s * 0.02, s * 0.14);
      ctx.closePath();
      ctx.fill();

      // Hard upper-left cel highlight crescent
      ctx.fillStyle = "#d8b4fe";
      ctx.beginPath();
      ctx.ellipse(-s * 0.24, -s * 0.36, s * 0.28, s * 0.12, -0.55, 0, Math.PI * 2);
      ctx.fill();

      // Crisp ink outline on cap
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, s * 0.06, s * 0.72, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, s * 0.22, -s * 0.72, s * 0.06);
      ctx.closePath();
      ctx.stroke();

      // Luminous inked spots
      [
        [-s * 0.38, -s * 0.18, s * 0.13],
        [s * 0.3, -s * 0.22, s * 0.15],
        [-s * 0.02, -s * 0.46, s * 0.11],
      ].forEach(([sx, sy, sr]) => {
        ctx.fillStyle = "#fae8ff";
        ctx.strokeStyle = ITEM_INK;
        ctx.lineWidth = Math.max(1, s * 0.055);
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      _drawSparkle(ctx, -s * 0.48, -s * 0.52, s * 0.14, "#f5d0fe");
      break;
    }

    // 3. Cyan Potion (anime corked round glass flask with cel-shaded cyan brew)
    case "potion": {
      // Cork stopper
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.roundRect(-s * 0.19, -s * 0.8, s * 0.38, s * 0.26, s * 0.06);
      ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(s * 0.02, -s * 0.78, s * 0.15, s * 0.22);
      ctx.beginPath();
      ctx.roundRect(-s * 0.19, -s * 0.8, s * 0.38, s * 0.26, s * 0.06);
      ctx.stroke();

      // Glass bottle neck
      ctx.fillStyle = "#cffafe";
      ctx.beginPath();
      ctx.roundRect(-s * 0.24, -s * 0.56, s * 0.48, s * 0.26, s * 0.06);
      ctx.fill();
      ctx.stroke();

      // Glass bulb background
      ctx.fillStyle = "#164e63";
      ctx.beginPath();
      ctx.arc(0, s * 0.15, s * 0.58, 0, Math.PI * 2);
      ctx.fill();

      // Clipped glowing cyan potion liquid with cel bands
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, s * 0.15, s * 0.52, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = "#06b6d4";
      ctx.fillRect(-s * 0.6, -s * 0.04, s * 1.2, s * 0.82);

      // Lower deep teal cel shadow
      ctx.fillStyle = "#0e7490";
      ctx.beginPath();
      ctx.ellipse(s * 0.14, s * 0.48, s * 0.52, s * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bright glowing meniscus band
      ctx.fillStyle = "#a5f3fc";
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.02, s * 0.5, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising tiny bubbles inside potion
      ctx.fillStyle = "#ecfeff";
      ctx.beginPath();
      ctx.arc(-s * 0.16, s * 0.24, s * 0.075, 0, Math.PI * 2);
      ctx.arc(s * 0.14, s * 0.14, s * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp glass outer ink outline + bright inner rim
      ctx.strokeStyle = "#ecfeff";
      ctx.lineWidth = Math.max(1.2, s * 0.06);
      ctx.beginPath();
      ctx.arc(0, s * 0.15, s * 0.5, Math.PI * 1.12, Math.PI * 1.5);
      ctx.stroke();

      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, s * 0.15, s * 0.58, 0, Math.PI * 2);
      ctx.stroke();

      // Anime curved glass specular shine pill
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-s * 0.28, -s * 0.06, s * 0.1, s * 0.18, 0.55, 0, Math.PI * 2);
      ctx.fill();
      _drawSparkle(ctx, s * 0.48, -s * 0.34, s * 0.16, "#cffafe");
      break;
    }

    // 4. Fiery Ember (layered cel-shaded anime flame)
    case "ember": {
      const drawFlamePath = (scaleX, scaleY, yOff) => {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.82 * scaleY + yOff);
        ctx.bezierCurveTo(
          s * 0.34 * scaleX,
          -s * 0.42 * scaleY + yOff,
          s * 0.72 * scaleX,
          -s * 0.04 * scaleY + yOff,
          s * 0.56 * scaleX,
          s * 0.38 * scaleY + yOff
        );
        ctx.quadraticCurveTo(0, s * 0.86 * scaleY + yOff, -s * 0.56 * scaleX, s * 0.38 * scaleY + yOff);
        ctx.bezierCurveTo(
          -s * 0.72 * scaleX,
          -s * 0.04 * scaleY + yOff,
          -s * 0.34 * scaleX,
          -s * 0.42 * scaleY + yOff,
          0,
          -s * 0.82 * scaleY + yOff
        );
        ctx.closePath();
      };

      // Outer crimson-orange flame tongue
      ctx.fillStyle = "#ea580c";
      drawFlamePath(1, 1, 0);
      ctx.fill();

      // Side flame shadow band
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.6);
      ctx.bezierCurveTo(s * 0.62, -s * 0.08, s * 0.58, s * 0.38, s * 0.02, s * 0.66);
      ctx.quadraticCurveTo(s * 0.28, s * 0.32, s * 0.08, -s * 0.6);
      ctx.closePath();
      ctx.fill();

      // Crisp dark ink outer contour
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      drawFlamePath(1, 1, 0);
      ctx.stroke();

      // Mid golden-amber flame cel band
      ctx.fillStyle = "#facc15";
      drawFlamePath(0.66, 0.68, s * 0.14);
      ctx.fill();

      // Inner white-hot core
      ctx.fillStyle = "#fffbeb";
      drawFlamePath(0.36, 0.42, s * 0.28);
      ctx.fill();

      // Floating ember sparks
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = Math.max(0.9, s * 0.05);
      [
        [-s * 0.48, -s * 0.44, s * 0.085],
        [s * 0.46, -s * 0.5, s * 0.07],
      ].forEach(([ex, ey, er]) => {
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    // 5. Bone Skull (crisp inked ivory skull with cel shadow & eerie glint)
    case "skull": {
      // Base bone fill
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.58, Math.PI * 0.82, Math.PI * 2.18);
      ctx.lineTo(s * 0.34, s * 0.56);
      ctx.quadraticCurveTo(0, s * 0.68, -s * 0.34, s * 0.56);
      ctx.closePath();
      ctx.fill();

      // Right-side cool slate cel shadow band
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.57, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.lineTo(s * 0.32, s * 0.55);
      ctx.quadraticCurveTo(s * 0.08, s * 0.62, s * 0.02, s * 0.52);
      ctx.quadraticCurveTo(s * 0.26, s * 0.04, s * 0.1, -s * 0.62);
      ctx.closePath();
      ctx.fill();

      // Upper-left bright specular bone patch
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.36, s * 0.22, s * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Crisp dark ink outline
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.58, Math.PI * 0.82, Math.PI * 2.18);
      ctx.lineTo(s * 0.34, s * 0.56);
      ctx.quadraticCurveTo(0, s * 0.68, -s * 0.34, s * 0.56);
      ctx.closePath();
      ctx.stroke();

      // Dark eye sockets
      ctx.fillStyle = ITEM_INK;
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.06, s * 0.16, s * 0.19, -0.1, 0, Math.PI * 2);
      ctx.ellipse(s * 0.22, -s * 0.06, s * 0.16, s * 0.19, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Ghostly cyan anime eye pinpoints
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.05, s * 0.058, 0, Math.PI * 2);
      ctx.arc(s * 0.22, -s * 0.05, s * 0.058, 0, Math.PI * 2);
      ctx.fill();

      // Nose cavity
      ctx.fillStyle = ITEM_INK;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.1);
      ctx.lineTo(s * 0.095, s * 0.26);
      ctx.lineTo(-s * 0.095, s * 0.26);
      ctx.closePath();
      ctx.fill();

      // Teeth notches
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = Math.max(1.2, s * 0.065);
      [-s * 0.14, 0, s * 0.14].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, s * 0.4);
        ctx.lineTo(tx, s * 0.6);
        ctx.stroke();
      });
      break;
    }

    // 6. Brass Cog (cel-shaded golden-brass toothed gear)
    case "gear": {
      const teeth = 8;
      const outerR = s * 0.74;
      const innerR = s * 0.53;

      const buildGearPath = () => {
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
      };

      // Warm brass base
      ctx.fillStyle = "#f59e0b";
      buildGearPath();
      ctx.fill();

      // Lower-right bronze cel shadow crescent
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.arc(0, 0, innerR, -0.25, Math.PI * 0.85);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      // Crisp dark ink outline
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      buildGearPath();
      ctx.stroke();

      // Inner gold ring highlight
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = Math.max(1.4, s * 0.085);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.4, Math.PI * 0.92, Math.PI * 1.72);
      ctx.stroke();

      // Center recessed hub
      ctx.fillStyle = "#29180e";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Brass rim inside hub
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny rivets around plate
      ctx.fillStyle = "#fef3c7";
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.39, Math.sin(a) * s * 0.39, s * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    // 7. Blue Rune Crystal (faceted sapphire crystal with glowing Raido rune)
    case "rune": {
      // Right darker facet
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.56, -s * 0.3);
      ctx.lineTo(s * 0.48, s * 0.56);
      ctx.lineTo(0, s * 0.78);
      ctx.closePath();
      ctx.fill();

      // Left bright cel facet
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(-s * 0.56, -s * 0.3);
      ctx.lineTo(-s * 0.48, s * 0.56);
      ctx.lineTo(0, s * 0.78);
      ctx.closePath();
      ctx.fill();

      // Top sky-white specular bevel
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.lineTo(-s * 0.52, -s * 0.28);
      ctx.lineTo(0, -s * 0.08);
      ctx.closePath();
      ctx.fill();

      // Crisp dark ink outline
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.56, -s * 0.3);
      ctx.lineTo(s * 0.48, s * 0.56);
      ctx.lineTo(0, s * 0.78);
      ctx.lineTo(-s * 0.48, s * 0.56);
      ctx.lineTo(-s * 0.56, -s * 0.3);
      ctx.closePath();
      ctx.stroke();

      // Glowing carved Raido rune glyph
      ctx.strokeStyle = "#f0f9ff";
      ctx.shadowColor = "#7dd3fc";
      ctx.shadowBlur = 10;
      ctx.lineWidth = Math.max(2, s * 0.13);
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.42);
      ctx.lineTo(-s * 0.14, s * 0.42);
      ctx.moveTo(-s * 0.14, -s * 0.4);
      ctx.lineTo(s * 0.24, -s * 0.14);
      ctx.lineTo(-s * 0.14, s * 0.06);
      ctx.lineTo(s * 0.26, s * 0.4);
      ctx.stroke();
      ctx.shadowBlur = 0;
      _drawSparkle(ctx, -s * 0.36, -s * 0.52, s * 0.15, "#e0f2fe");
      break;
    }

    // 8. Void Shard (sharp jagged cel-shaded violet arcane shard)
    case "voidshard": {
      // Left luminous face
      ctx.fillStyle = "#a78bfa";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(-s * 0.52, -s * 0.06);
      ctx.lineTo(0, s * 0.8);
      ctx.closePath();
      ctx.fill();

      // Right deep indigo face
      ctx.fillStyle = "#5b21b6";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(s * 0.52, -s * 0.06);
      ctx.lineTo(0, s * 0.8);
      ctx.closePath();
      ctx.fill();

      // Sharp upper cel highlight wedge
      ctx.fillStyle = "#ede9fe";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(-s * 0.44, -s * 0.08);
      ctx.lineTo(-s * 0.04, -s * 0.02);
      ctx.closePath();
      ctx.fill();

      // Crisp dark ink outline
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(s * 0.52, -s * 0.06);
      ctx.lineTo(0, s * 0.8);
      ctx.lineTo(-s * 0.52, -s * 0.06);
      ctx.closePath();
      ctx.stroke();

      // Glowing inner facet seam
      ctx.strokeStyle = "#f5f3ff";
      ctx.lineWidth = Math.max(1.1, s * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.lineTo(0, s * 0.76);
      ctx.stroke();

      // Small floating void splinter
      ctx.fillStyle = "#c4b5fd";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = Math.max(1, s * 0.055);
      ctx.beginPath();
      ctx.moveTo(s * 0.52, -s * 0.54);
      ctx.lineTo(s * 0.68, -s * 0.34);
      ctx.lineTo(s * 0.48, -s * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      _drawSparkle(ctx, -s * 0.46, -s * 0.46, s * 0.16, "#ede9fe");
      break;
    }

    // 9. Golden Astral Key
    case "key": {
      ctx.rotate(-0.65);

      // Shaft
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.roundRect(-s * 0.14, -s * 0.12, s * 0.88, s * 0.24, s * 0.08);
      ctx.fill();
      ctx.fillStyle = "#ca8a04";
      ctx.fillRect(-s * 0.1, s * 0.02, s * 0.8, s * 0.08);
      ctx.beginPath();
      ctx.roundRect(-s * 0.14, -s * 0.12, s * 0.88, s * 0.24, s * 0.08);
      ctx.stroke();

      // Key teeth
      ctx.fillStyle = "#eab308";
      ctx.fillRect(s * 0.42, s * 0.1, s * 0.13, s * 0.26);
      ctx.strokeRect(s * 0.42, s * 0.1, s * 0.13, s * 0.26);
      ctx.fillRect(s * 0.61, s * 0.1, s * 0.12, s * 0.2);
      ctx.strokeRect(s * 0.61, s * 0.1, s * 0.12, s * 0.2);

      // Ornate bow ring
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner starlight bow cutout
      ctx.fillStyle = "#2b1c06";
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Highlight arc & astral glint
      ctx.strokeStyle = "#fef9c3";
      ctx.lineWidth = Math.max(1.2, s * 0.065);
      ctx.beginPath();
      ctx.arc(-s * 0.4, 0, s * 0.26, Math.PI * 1.1, Math.PI * 1.65);
      ctx.stroke();
      _drawSparkle(ctx, -s * 0.4, 0, s * 0.13, "#fef9c3");
      _drawSparkle(ctx, s * 0.48, -s * 0.28, s * 0.16, "#ffffff");
      break;
    }

    // 10. Starlight Amulet
    case "amulet": {
      // Top golden bail loop
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW * 1.4;
      ctx.beginPath();
      ctx.arc(0, -s * 0.62, s * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = Math.max(1.3, s * 0.075);
      ctx.stroke();

      // Ornate golden bezel
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.58, 0, Math.PI * 2);
      ctx.fill();

      // Bezel lower cel shadow
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.56, 0.15, Math.PI * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.58, 0, Math.PI * 2);
      ctx.stroke();

      // Vivid turquoise starlight gem
      ctx.fillStyle = "#0d9488";
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.41, 0, Math.PI * 2);
      ctx.fill();

      // Bright cel-shaded upper gem band
      ctx.fillStyle = "#5eead4";
      ctx.beginPath();
      ctx.ellipse(-s * 0.08, -s * 0.06, s * 0.26, s * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = Math.max(1.2, s * 0.065);
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.41, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp 4-point starlight crest inside gem
      _drawSparkle(ctx, 0, s * 0.08, s * 0.27, "#ffffff");
      _drawSparkle(ctx, s * 0.42, -s * 0.36, s * 0.14, "#ccfbf1");
      break;
    }

    default: {
      ctx.fillStyle = "#f5e6c8";
      ctx.strokeStyle = ITEM_INK;
      ctx.lineWidth = inkW;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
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

  // 2. Crisp dark-inked medallion disc
  ctx.save();
  ctx.shadowColor = item.glow;
  ctx.shadowBlur = 12 * item.glowIntensity * pulseFactor;
  ctx.fillStyle = item.bgColor;
  ctx.strokeStyle = ITEM_INK;
  ctx.lineWidth = Math.max(2.4, radius * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Bright metallic/item rim + crisp inner accent ring
  ctx.lineWidth = Math.max(1.8, radius * 0.1);
  ctx.strokeStyle = selected ? "#fde047" : item.color;
  ctx.beginPath();
  ctx.arc(0, 0, radius - ctx.lineWidth * 0.6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = Math.max(0.8, radius * 0.045);
  ctx.strokeStyle = item.accent || "rgba(255, 248, 220, 0.55)";
  ctx.globalAlpha = alpha * 0.55;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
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

  // 5. Crisp custom anime cel-shaded vector item illustration
  drawItemIcon(ctx, item.id, radius * 0.68);

  // 6. Optional stack count pill (bottom-right)
  if (count !== null && count !== undefined) {
    const pillR = Math.max(7.5, radius * 0.36);
    const px = radius * 0.68;
    const py = radius * 0.68;

    ctx.fillStyle = ITEM_INK;
    ctx.strokeStyle = "#fde047";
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
