import { COLORS, TAU, clamp, easeOut, glow, neonStroke, onStage, random } from "./shared";
import type { DrawAnimation } from "./shared";

const SPARKS = 260;

// Crash: an explosion of sparks that fills the screen, then shimmers away
export const drawCrash: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;
    const corner = Math.hypot(width, height) / 2;

    glow(ctx, unit * 0.75, COLORS.gold, fade ** 4 * 0.8);

    // Shockwave
    const wave = clamp(progress * 1.8);
    ctx.beginPath();
    ctx.arc(0, 0, easeOut(wave) * corner * 0.9, 0, TAU);
    neonStroke(ctx, COLORS.gold, unit * (0.001 + (1 - wave) * 0.008), (1 - wave) ** 1.5);

    // Sparks: long streaks at first, shrinking to twinkling points
    for (let i = 0; i < SPARKS; i++) {
      const angle = random(i) * TAU;
      const reach = corner * (0.12 + random(i + 300) * 0.95);
      const head = easeOut(progress, 4) * reach;
      const tail = easeOut(progress - 0.05, 4) * reach;
      const twinkle = 0.65 + 0.35 * Math.sin(progress * 50 + i * 1.7);
      const life = clamp(1 - progress / (0.5 + random(i + 600) * 0.5));
      if (life === 0) continue;

      const x = Math.cos(angle);
      const y = Math.sin(angle);
      const size = unit * (0.0015 + random(i + 900) ** 3 * 0.005);
      ctx.beginPath();
      ctx.moveTo(x * tail, y * tail);
      ctx.lineTo(x * head, y * head);
      ctx.strokeStyle = `rgb(${COLORS.gold})`;
      ctx.lineWidth = size * 3;
      ctx.globalAlpha = life * twinkle * 0.2;
      ctx.stroke();
      ctx.strokeStyle = i % 4 === 0 ? "#fff" : `rgb(${COLORS.gold})`;
      ctx.lineWidth = size;
      ctx.globalAlpha = life * twinkle;
      ctx.stroke();
    }
  });
