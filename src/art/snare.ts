import { COLORS, TAU, easeOut, glow, neonStroke, onStage, random } from "./shared";
import type { DrawAnimation } from "./shared";

const WIRES = 19;
const POINTS = 64;
const SHARDS = 40;

// Snare: wires rattle inside a drum of light while shards crack off the rim
export const drawSnare: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;
    const burst = easeOut(progress, 5);
    const radius = unit * (0.2 + burst * 0.05);

    glow(ctx, radius * 2, COLORS.rose, fade ** 3 * 0.55);

    // Wires, cut to the shape of the drum
    const amplitude = unit * 0.022 * fade ** 2.5;
    ctx.beginPath();
    for (let i = 0; i < WIRES; i++) {
      const y = ((i + 1) / (WIRES + 1) - 0.5) * 2 * radius;
      const halfLength = Math.sqrt(radius ** 2 - y ** 2) * 0.96;
      for (let j = 0; j <= POINTS; j++) {
        const t = j / POINTS;
        const pinned = Math.sin(t * Math.PI); // keeps both ends in place
        const wave = Math.sin(t * (24 + random(i) * 16) + i * 2 + progress * 60);
        const x = (t * 2 - 1) * halfLength;
        const offset = wave * pinned * amplitude;
        if (j === 0) ctx.moveTo(x, y + offset);
        else ctx.lineTo(x, y + offset);
      }
    }
    neonStroke(ctx, COLORS.rose, unit * 0.0018, fade ** 1.3);

    // Rim
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    neonStroke(ctx, COLORS.rose, unit * (0.002 + fade ** 3 * 0.006), fade);

    // Shards
    ctx.beginPath();
    for (let i = 0; i < SHARDS; i++) {
      const angle = ((i + random(i + 50)) / SHARDS) * TAU;
      const reach = unit * (0.04 + random(i + 200) * 0.18);
      const start = radius + unit * 0.015 + burst * reach;
      const end = start + reach * 0.45 * fade;
      ctx.moveTo(Math.cos(angle) * start, Math.sin(angle) * start);
      ctx.lineTo(Math.cos(angle) * end, Math.sin(angle) * end);
    }
    neonStroke(ctx, COLORS.rose, unit * 0.0028, fade ** 2);
  });
