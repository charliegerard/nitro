const LAYERS = ["#7c2d12", "#c2410c", "#fb923c"]; // back to front
const POINTS = 90;
const SIZE = 150;
const WOBBLE = 0.35;

// Low tom: a big, heavy blob that wobbles slowly, like a deep drum skin
// progress goes from 0 (just hit) to 1 (finished)
export const drawTom3 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalAlpha = 1 - progress ** 2; // stays solid for longer, like a ringing low note

  LAYERS.forEach((color, i) => {
    // The front layer moves first and the ones behind follow, like an echo
    const behind = LAYERS.length - 1 - i;
    const local = Math.max(0, progress - behind * 0.06);
    const eased = 1 - (1 - local) ** 3;
    const radius = SIZE + eased * (30 + behind * 50);

    // Swings between stretched wide and stretched tall, settling into a circle
    const wobble = Math.cos(local * Math.PI * 4) * (1 - local) ** 2 * WOBBLE;

    ctx.fillStyle = color;
    ctx.beginPath();
    for (let j = 0; j < POINTS; j++) {
      const angle = (j / POINTS) * Math.PI * 2;
      const r = radius * (1 + wobble * Math.cos(angle * 2));
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();
  });

  ctx.restore();
};
