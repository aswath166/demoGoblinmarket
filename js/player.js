/**
 * Goblin Market — Anime Adventurer Player (js/player.js)
 * Exposes `Player` class rendered in crisp `#140c18` dark ink outlines and
 * two-tone cel shading:
 * - Spiky brown hair with anime specular shine
 * - Expressive gleaming eyes
 * - Green tunic with gold trim
 * - Flowing red scarf
 * - Strapped leather backpack with rolled parchment scrolls
 * - Idle trade ledger held open when standing still
 */

class Player {
  constructor(x = 640, y = 518) {
    this.x = x;
    this.y = y;
    this.radius = 18;
    this.speed = 245;
    this.facing = 1;
    this.walkPhase = 0;
    this.moving = false;
    this.target = null; // click-to-move destination { x, y, interactTarget }
    this.idleTime = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.target = null;
    this.moving = false;
    this.idleTime = 0;
  }

  draw(ctx, totalTime = 0) {
    const ink = "#140c18";
    const bob = this.moving
      ? Math.abs(Math.sin(this.walkPhase)) * 5
      : Math.sin(totalTime * 3.1) * 1.6;
    const legSwing = this.moving ? Math.sin(this.walkPhase) * 5.2 : 0;
    const scarfWave = Math.sin(totalTime * (this.moving ? 10 : 4.2)) * 3.2;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Warm golden ground lantern pool around player
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
    aura.addColorStop(0, "rgba(255, 220, 128, 0.24)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 2, 58, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ground contact shadow
    ctx.fillStyle = "rgba(10, 6, 16, 0.52)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle player indicator ring
    ctx.strokeStyle = "rgba(255, 220, 112, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 23, 8.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Boots with ink outline
    ctx.fillStyle = "#452616";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-6 + legSwing * 0.5, -2, 5.2, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6 - legSwing * 0.5, -2, 5.2, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -bob);
    ctx.scale(this.facing, 1);

    // 1. Strapped leather backpack with rolled parchment scrolls (behind torso)
    ctx.save();
    // Leather pack body
    ctx.fillStyle = "#7c3f1c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-21, -33, 14, 21, 4);
    ctx.fill();
    ctx.stroke();

    // Cel shadow side on backpack
    ctx.fillStyle = "#4f260e";
    ctx.fillRect(-19, -18, 10, 5);

    // Top flap + brass buckle
    ctx.fillStyle = "#9a5024";
    ctx.beginPath();
    ctx.roundRect(-22, -34, 15, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-16, -28, 4, 3.5);
    ctx.strokeRect(-16, -28, 4, 3.5);

    // Rolled parchment scrolls tucked into top of backpack
    [
      { x: -18, y: -40, r: -0.25 },
      { x: -12, y: -42, r: 0.14 },
    ].forEach((sc) => {
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.r);
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.roundRect(-3, -7, 6, 13, 2.5);
      ctx.fill();
      ctx.stroke();
      // Red ribbon tie
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(-3, -1, 6, 2.5);
      ctx.restore();
    });
    ctx.restore();

    // 2. Fluttering red scarf tail (behind shoulder)
    ctx.fillStyle = "#e11d48";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.quadraticCurveTo(-18, -32 + scarfWave * 0.6, -25, -26 + scarfWave);
    ctx.lineTo(-22, -20 + scarfWave);
    ctx.quadraticCurveTo(-13, -27 + scarfWave * 0.5, -3, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Green tunic with cel shadow band & gold trim
    ctx.fillStyle = "#16a34a";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-9, -35);
    ctx.lineTo(9, -35);
    ctx.lineTo(14, -5);
    ctx.quadraticCurveTo(0, 1, -14, -5);
    ctx.closePath();
    ctx.fill();

    // Cel shadow side
    ctx.fillStyle = "#14532d";
    ctx.beginPath();
    ctx.moveTo(-9, -35);
    ctx.lineTo(-2, -35);
    ctx.lineTo(-2, -1);
    ctx.lineTo(-14, -5);
    ctx.closePath();
    ctx.fill();

    // Outer ink stroke on tunic
    ctx.beginPath();
    ctx.moveTo(-9, -35);
    ctx.lineTo(9, -35);
    ctx.lineTo(14, -5);
    ctx.quadraticCurveTo(0, 1, -14, -5);
    ctx.closePath();
    ctx.stroke();

    // Gold hem & front seam
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.quadraticCurveTo(0, -3, 12, -8);
    ctx.moveTo(2, -33);
    ctx.lineTo(3, -6);
    ctx.stroke();

    // Leather belt + brass buckle
    ctx.fillStyle = "#5c2d12";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    ctx.fillRect(-11, -17, 22, 4.5);
    ctx.strokeRect(-11, -17, 22, 4.5);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(0, -17.5, 5, 5.5);
    ctx.strokeRect(0, -17.5, 5, 5.5);

    // Backpack shoulder strap across chest
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-8, -33);
    ctx.lineTo(7, -14);
    ctx.stroke();

    // 4. Red scarf collar wrap
    ctx.fillStyle = "#f43f5e";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(-11, -37, 22, 6.5, 3);
    ctx.fill();
    ctx.stroke();

    // 5. Idle Trade Ledger (held open when standing still)
    if (!this.moving) {
      const ledgerBob = Math.sin(totalTime * 2.4) * 1.4;
      ctx.save();
      ctx.translate(15, -20 + ledgerBob);
      ctx.rotate(-0.18);

      // Leather cover
      ctx.fillStyle = "#78350f";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-7, -7, 15, 13, 2);
      ctx.fill();
      ctx.stroke();

      // Open cream parchment pages
      ctx.fillStyle = "#fffbeb";
      ctx.fillRect(-5.5, -5.5, 12, 10);
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0.5, -5.5);
      ctx.lineTo(0.5, 4.5);
      ctx.moveTo(-4, -2);
      ctx.lineTo(-1, -2);
      ctx.moveTo(2, -2);
      ctx.lineTo(5, -2);
      ctx.moveTo(-4, 1);
      ctx.lineTo(-1, 1);
      ctx.stroke();

      // Tiny gold sparkle on ledger
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(4, -7.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Head
    ctx.fillStyle = "#ffe5cc";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -46, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle rosy anime cheek
    ctx.fillStyle = "rgba(244, 63, 94, 0.28)";
    ctx.beginPath();
    ctx.ellipse(2.5, -42, 2.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 7. Spiky brown anime hair with cel shine
    ctx.fillStyle = "#6b3f22";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-12, -45);
    ctx.lineTo(-15, -51);
    ctx.lineTo(-9, -51);
    ctx.lineTo(-11, -59);
    ctx.lineTo(-3, -55);
    ctx.lineTo(2, -62);
    ctx.lineTo(6, -55);
    ctx.lineTo(13, -57);
    ctx.lineTo(10, -50);
    ctx.lineTo(15, -46);
    ctx.lineTo(9, -44);
    ctx.quadraticCurveTo(2, -50, -5, -45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm hair cel highlight arc
    ctx.fillStyle = "#a1623a";
    ctx.beginPath();
    ctx.ellipse(0, -53, 6.2, 2.2, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // 8. Expressive gleaming eyes
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.ellipse(5.5, -44.5, 2.4, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bright gleaming emerald-gold lower iris
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.ellipse(5.6, -43.2, 1.6, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Twin anime eye specular glints
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(6.2, -46, 1.15, 0, Math.PI * 2);
    ctx.arc(4.8, -43.2, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful confident smile
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(5, -40.5, 2.5, 0.15, Math.PI * 0.75);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }
}

window.Player = Player;
