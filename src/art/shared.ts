export type DrawAnimation = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number, // from 0 (just hit) to 1 (finished)
) => void;

export const TAU = Math.PI * 2;

// Colours are "r, g, b" so they can be used with any opacity
export const COLORS = {
  violet: "139, 61, 255",
  ice: "120, 220, 255",
  rose: "255, 60, 120",
  blue: "40, 130, 255",
  teal: "20, 230, 180",
  ember: "255, 90, 30",
  gold: "255, 180, 60",
};

export const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Fast at first, then slowing down. A higher power gives a sharper attack
export const easeOut = (t: number, power = 3) => 1 - (1 - clamp(t)) ** power;

// Always returns the same "random" number (0 to 1) for a given seed, so
// particles keep the same path from one frame to the next
export const random = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Runs `draw` with the origin in the centre of the screen and overlapping
// colours adding up like light. `unit` is the shortest side of the screen, so
// sizes based on it look the same on a laptop and on a projector
export const onStage = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  draw: (unit: number) => void,
) => {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  draw(Math.min(width, height));
  ctx.restore();
};

// Soft round light
export const glow = (
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
  alpha: number,
) => {
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, `rgba(${color}, 1)`);
  gradient.addColorStop(0.35, `rgba(${color}, 0.35)`);
  gradient.addColorStop(0.7, `rgba(${color}, 0.07)`);
  gradient.addColorStop(1, `rgba(${color}, 0)`);
  ctx.globalAlpha = clamp(alpha);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fill();
};

// Strokes the current path like a neon tube: wide faint halo, bright core.
// Much cheaper than ctx.shadowBlur on a large screen
export const neonStroke = (
  ctx: CanvasRenderingContext2D,
  color: string,
  lineWidth: number,
  alpha: number,
) => {
  const opacity = clamp(alpha);
  ctx.strokeStyle = `rgb(${color})`;
  for (const [scale, strength] of [
    [9, 0.05],
    [5, 0.09],
    [2.5, 0.2],
    [1, 0.9],
  ]) {
    ctx.lineWidth = lineWidth * scale;
    ctx.globalAlpha = opacity * strength;
    ctx.stroke();
  }
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = lineWidth * 0.5;
  ctx.globalAlpha = opacity * 0.6;
  ctx.stroke();
};
