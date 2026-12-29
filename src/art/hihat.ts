import { COLORS, TAU, easeOut, glow, neonStroke, onStage, random } from "./shared";
import type { DrawAnimation } from "./shared";

const NEEDLES = 96;

// Hi-hat: a crisp burst of fine needles of light
export const drawHiHat: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;
    const burst = easeOut(progress, 4);

    glow(ctx, unit * 0.2, COLORS.ice, fade ** 3 * 0.5);

    ctx.beginPath();
    for (let i = 0; i < NEEDLES; i++) {
      const angle = ((i + random(i) * 0.8) / NEEDLES) * TAU;
      const reach = unit * (0.06 + random(i + 100) ** 2 * 0.2);
      const start = unit * 0.1 + burst * reach;
      const length = reach * 0.6 * fade;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      ctx.moveTo(x * start, y * start);
      ctx.lineTo(x * (start + length), y * (start + length));
    }
    neonStroke(ctx, COLORS.ice, unit * 0.0018, fade ** 1.5);

    // The two cymbals: thin rings that start together and separate
    for (const direction of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(0, 0, unit * (0.09 + direction * burst * 0.012), 0, TAU);
      neonStroke(ctx, COLORS.ice, unit * 0.0022, fade ** 2);
    }
  });
