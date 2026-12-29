import { COLORS, TAU, easeOut, glow, neonStroke, onStage } from "./shared";
import type { DrawAnimation } from "./shared";

const ECHOES = 5;
const POINTS = 120;
const WOBBLE = 0.28;

// Low tom: a heavy, molten drum skin that wobbles slowly and rings out
export const drawTom3: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;

    // Swings between stretched wide and stretched tall, settling into a circle
    const traceSkin = (time: number, radius: number) => {
      const wobble = Math.cos(time * Math.PI * 4) * (1 - time) ** 2 * WOBBLE;
      ctx.beginPath();
      for (let i = 0; i < POINTS; i++) {
        const angle = (i / POINTS) * TAU;
        const r = radius * (1 + wobble * Math.cos(angle * 2));
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      ctx.closePath();
    };

    glow(ctx, unit * 0.48, COLORS.ember, fade ** 2 * 0.5);

    // Skin, dark in the middle and hot at the edge
    const radius = unit * (0.2 + easeOut(progress) * 0.03);
    const body = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.25);
    body.addColorStop(0, `rgba(${COLORS.ember}, 0.08)`);
    body.addColorStop(0.6, `rgba(${COLORS.ember}, 0.3)`);
    body.addColorStop(1, `rgba(${COLORS.ember}, 0.95)`);
    traceSkin(progress, radius);
    ctx.globalAlpha = fade;
    ctx.fillStyle = body;
    ctx.fill();
    neonStroke(ctx, COLORS.ember, unit * (0.003 + fade ** 2 * 0.008), fade);

    // Echoes of the same wobble, later and further out
    for (let i = 1; i <= ECHOES; i++) {
      const time = progress - i * 0.05;
      if (time <= 0) continue;
      traceSkin(time, radius + unit * easeOut(time) * i * 0.04);
      neonStroke(
        ctx,
        COLORS.ember,
        unit * 0.0025,
        fade ** 1.5 * (1 - i / (ECHOES + 1)) * 0.8,
      );
    }
  });
