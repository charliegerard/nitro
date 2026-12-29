const TRIANGLES = 3;

// Mid tom: nested triangles spinning in alternating directions
// progress goes from 0 (just hit) to 1 (finished)
export const drawTom2 = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  const eased = 1 - (1 - progress) ** 3;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalAlpha = 1 - progress;
  ctx.strokeStyle = "#4ade80";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3 + (1 - progress) * 8;

  for (let i = 0; i < TRIANGLES; i++) {
    const direction = i % 2 === 0 ? 1 : -1;
    const radius = (60 + eased * 200) * ((i + 1) / TRIANGLES);
    const rotation = -Math.PI / 2 + direction * eased * (Math.PI / 2);

    ctx.beginPath();
    for (let corner = 0; corner < 3; corner++) {
      const angle = rotation + (corner / 3) * Math.PI * 2;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
};
