const ARMS = 3;
const DOTS = 14;

// Ride: spiral arms of dots unwinding from the centre
// progress goes from 0 (just hit) to 1 (finished)
export const drawRide = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  const eased = 1 - (1 - progress) ** 3;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(eased * Math.PI);
  ctx.globalAlpha = 1 - progress;
  ctx.fillStyle = "#2dd4bf";

  for (let arm = 0; arm < ARMS; arm++) {
    for (let i = 0; i < DOTS; i++) {
      const t = (i + 1) / DOTS; // close to 0 at the centre, 1 at the tip
      const angle = (arm / ARMS) * Math.PI * 2 + t * Math.PI * 1.2;
      const distance = 30 + t * eased * 270;
      ctx.beginPath();
      ctx.arc(
        Math.cos(angle) * distance,
        Math.sin(angle) * distance,
        3 + t * 7,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  ctx.restore();
};
