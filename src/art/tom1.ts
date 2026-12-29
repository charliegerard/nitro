import { COLORS, TAU, easeOut, glow, neonStroke, onStage } from "./shared";
import type { DrawAnimation } from "./shared";

const RINGS = 6;

// High tom: tight ripples spreading one after another, like a drop in water
export const drawTom1: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    glow(ctx, unit * 0.25, COLORS.blue, (1 - progress) ** 3 * 0.8);

    for (let i = 0; i < RINGS; i++) {
      // Each ring starts a little later and travels less far than the last
      const delay = i * 0.07;
      const local = (progress - delay) / (1 - delay);
      if (local <= 0) continue;

      const fade = 1 - local;
      const strength = 1 - i / RINGS;
      const radius = unit * (0.03 + easeOut(local) * (0.32 - i * 0.045));
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      neonStroke(
        ctx,
        COLORS.blue,
        unit * (0.0015 + fade ** 2 * 0.007 * strength),
        fade ** 1.5 * (0.4 + strength * 0.6),
      );
    }
  });
