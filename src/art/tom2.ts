import { COLORS, TAU, easeOut, glow, neonStroke, onStage } from "./shared";
import type { DrawAnimation } from "./shared";

const ECHOES = 9;

// Mid tom: a triangle that twists open, leaving a fan of echoes behind it
export const drawTom2: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;

    glow(ctx, unit * 0.32, COLORS.teal, fade ** 3 * 0.6);

    for (let i = 0; i < ECHOES; i++) {
      // Each echo shows where the triangle was a moment earlier
      const eased = easeOut(progress - i * 0.025, 4);
      const radius = unit * (0.08 + eased * 0.27) * (1 - i * 0.07);
      const rotation = -Math.PI / 2 + (eased - 1) * (TAU / 3) - i * 0.07;
      const strength = (1 - i / ECHOES) ** 1.5;

      ctx.beginPath();
      for (let corner = 0; corner < 3; corner++) {
        const angle = rotation + (corner / 3) * TAU;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      ctx.closePath();
      neonStroke(
        ctx,
        COLORS.teal,
        unit * (0.0015 + fade ** 2 * 0.005 * strength),
        fade ** 1.3 * strength,
      );
    }
  });
