const WIRES = 9;
const POINTS = 40;
const SIZE = 320;

// progress goes from 0 (just hit) to 1 (finished)
export const drawSnare = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) => {
  // Fast at first, then slowing down
  const eased = 1 - (1 - progress) ** 3;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalAlpha = 1 - progress;
  ctx.strokeStyle = "#fb7185";
  ctx.lineJoin = "round";

  // Square frame that snaps outwards and twists slightly
  ctx.save();
  ctx.rotate(eased * (Math.PI / 8));
  const frame = SIZE + eased * 160;
  ctx.lineWidth = 2 + (1 - progress) * 10;
  ctx.strokeRect(-frame / 2, -frame / 2, frame, frame);
  ctx.restore();

  // Snare wires: horizontal lines that rattle, then settle flat
  const amplitude = 22 * (1 - progress) ** 2;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < WIRES; i++) {
    const y = (i / (WIRES - 1) - 0.5) * SIZE * 0.7;
    for (let j = 0; j <= POINTS; j++) {
      const t = j / POINTS;
      const x = (t - 0.5) * SIZE * 0.8;
      // Keeps both ends of the wire pinned in place
      const pinned = Math.sin(t * Math.PI);
      const wave = Math.sin(t * 30 + i * 2 + progress * 50);
      const offset = wave * pinned * amplitude;
      if (j === 0) ctx.moveTo(x, y + offset);
      else ctx.lineTo(x, y + offset);
    }
  }
  ctx.stroke();

  ctx.restore();
};
