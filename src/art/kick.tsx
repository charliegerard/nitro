export const drawKick = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  ctx.fillStyle = "#c084fc";
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 50 + progress * 200, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const Kick = () => {
  return <p>Hello</p>;
};
