/**
 * Goblin Market — Illustrated Anime Tutorial Cards (js/tutorial.js)
 * Renders 3 crisp cel-shaded canvas tutorial cards for the Homepage overlay:
 * 1. Gather Leaves Near Shops
 * 2. Trade at Big Artifact Stalls
 * 3. Unlock Elder & Beat Hazards
 */

function _tutInkFrame(ctx, w, h, topCol, botCol) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#140c18";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}

function renderTutorialCard(canvas, cardIndex = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const ink = "#140c18";

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (cardIndex === 0) {
    // 1. Gather Leaves Near Shops
    _tutInkFrame(ctx, w, h, "#1e1b4b", "#0f3d2e");
    // Moonlit horizon glow
    ctx.fillStyle = "rgba(74, 222, 128, 0.22)";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.62, 68, 0, Math.PI * 2);
    ctx.fill();

    // Small shop awning edge
    ctx.fillStyle = "#15803d";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(14, 18, 84, 28);
    ctx.strokeRect(14, 18, 84, 28);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(36, 18, 20, 28);
    ctx.strokeRect(36, 18, 20, 28);

    // Glowing Moonleaf bush
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(w * 0.56, h * 0.62, 22, 0, Math.PI * 2);
    ctx.arc(w * 0.44, h * 0.65, 17, 0, Math.PI * 2);
    ctx.arc(w * 0.68, h * 0.65, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (typeof window.drawItemIcon === "function") {
      ctx.save();
      ctx.translate(w * 0.56, h * 0.44);
      window.drawItemIcon(ctx, "herb", 24);
      ctx.restore();
    }

    // [E] key badge
    ctx.fillStyle = ink;
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(w - 58, 16, 42, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#bbf7d0";
    ctx.font = '800 12px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("[E]", w - 37, 29);

    ctx.fillStyle = "#fef3c7";
    ctx.font = '800 12px "Nunito", sans-serif';
    ctx.fillText("+1 Herb · +50 Score · +15 Gold", w * 0.5, h - 18);
  } else if (cardIndex === 1) {
    // 2. Trade at Big Artifact Stalls
    _tutInkFrame(ctx, w, h, "#2e1042", "#3b1e10");
    ctx.fillStyle = "rgba(253, 224, 71, 0.2)";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 76, 0, Math.PI * 2);
    ctx.fill();

    // Big trade bubble pill
    ctx.fillStyle = "rgba(20, 12, 24, 0.92)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(w * 0.16, h * 0.24, w * 0.68, 56, 14);
    ctx.fill();
    ctx.stroke();

    if (typeof window.drawItemIcon === "function") {
      ctx.save();
      ctx.translate(w * 0.31, h * 0.24 + 28);
      window.drawItemIcon(ctx, "herb", 18);
      ctx.restore();
      ctx.save();
      ctx.translate(w * 0.69, h * 0.24 + 28);
      window.drawItemIcon(ctx, "potion", 18);
      ctx.restore();
    }

    ctx.fillStyle = "#fde047";
    ctx.font = '900 22px "Nunito", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("➜", w * 0.5, h * 0.24 + 28);

    ctx.fillStyle = "#fef3c7";
    ctx.font = '800 12px "Nunito", sans-serif';
    ctx.fillText("Chain Trades Through Artifact Stalls", w * 0.5, h - 18);
  } else {
    // 3. Unlock Elder & Beat Hazards
    _tutInkFrame(ctx, w, h, "#1e1b4b", "#4c1d3d");

    // Shifting barrier preview left
    ctx.fillStyle = "#3b3a78";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(18, h * 0.52, 62, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Astral Amulet center
    if (typeof window.drawItemIcon === "function") {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.44);
      window.drawItemIcon(ctx, "amulet", 28);
      ctx.restore();
    }

    // Red-cloaked pickpocket silhouette right
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w - 50, h * 0.44);
    ctx.lineTo(w - 30, h * 0.72);
    ctx.lineTo(w - 70, h * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(w - 50, h * 0.4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.font = '800 12px "Nunito", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Dodge Barriers, Fog & Pickpockets!", w * 0.5, h - 18);
  }

  ctx.restore();
}

window.renderTutorialCard = renderTutorialCard;
