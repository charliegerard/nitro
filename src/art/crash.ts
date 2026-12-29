const PARTICLES = 90;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Big cymbal: an explosion of particles that fills the screen
// progress goes from 0 (just hit) to 1 (finished)
export const drawCrash = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  const eased = 1 - (1 - progress) ** 3;
  const maxDistance = Math.hypot(width, height) / 2;

  ctx.save();
  ctx.translate(width / 2, height / 2);

  // Shockwave
  ctx.globalAlpha = (1 - progress) * 0.6;
  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 1 + (1 - progress) * 24;
  ctx.beginPath();
  ctx.arc(0, 0, eased * maxDistance * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Particles. Angle and speed come from the index rather than Math.random(),
  // so each particle keeps the same path from one frame to the next
  ctx.globalAlpha = 1 - progress;
  ctx.fillStyle = "#fbbf24";
  for (let i = 0; i < PARTICLES; i++) {
    const angle = i * GOLDEN_ANGLE;
    const speed = 0.25 + ((i * 37) % PARTICLES) / PARTICLES;
    const distance = eased * maxDistance * speed;
    const size = (3 + (i % 5) * 2) * (1 - progress);
    ctx.beginPath();
    ctx.arc(
      Math.cos(angle) * distance,
      Math.sin(angle) * distance,
      size,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.restore();
};
