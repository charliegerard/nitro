const RAYS = 24;

// progress goes from 0 (just hit) to 1 (finished)
export const drawHiHat = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  // Fast at first, then slowing down, for a sharp "tss" feel
  const eased = 1 - (1 - progress) ** 3;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalAlpha = 1 - progress;
  ctx.strokeStyle = "#fde047";
  ctx.lineCap = "round";

  // Thin rays shooting outwards, alternating long and short
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < RAYS; i++) {
    const angle = (i / RAYS) * Math.PI * 2;
    const reach = i % 2 === 0 ? 260 : 180;
    const outer = 90 + eased * reach;
    const inner = 90 + eased * reach * 0.7;
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
  }
  ctx.stroke();

  // Two cymbals, seen from the side, that start closed and spring apart
  const gap = 4 + eased * 24;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-70, -gap);
  ctx.quadraticCurveTo(0, -gap - 24, 70, -gap);
  ctx.moveTo(-70, gap);
  ctx.quadraticCurveTo(0, gap + 24, 70, gap);
  ctx.stroke();

  ctx.restore();
};
