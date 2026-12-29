const RINGS = 4;

// High tom: rings rippling outwards one after another
// progress goes from 0 (just hit) to 1 (finished)
export const drawTom1 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.strokeStyle = "#38bdf8";

  for (let i = 0; i < RINGS; i++) {
    // Each ring starts a little later than the previous one
    const delay = i * 0.12;
    const local = (progress - delay) / (1 - delay);
    if (local < 0) continue;

    const eased = 1 - (1 - local) ** 3;
    ctx.globalAlpha = 1 - local;
    ctx.lineWidth = 2 + (1 - local) * 12;
    ctx.beginPath();
    ctx.arc(0, 0, 30 + eased * (240 - i * 40), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
};
