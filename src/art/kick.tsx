import { COLORS, TAU, easeOut, glow, neonStroke, onStage } from "./shared";
import type { DrawAnimation } from "./shared";

const FLASH = 0.15; // portion of the animation with the white flash

// Kick: a disc of light slams outwards, then hollows into a thinning ring
export const drawKick: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;
    const outer = unit * (0.12 + easeOut(progress, 5) * 0.2);
    const inner = outer * progress ** 0.7;

    glow(ctx, outer * 2.2, COLORS.violet, fade ** 2 * 0.6);

    // Disc, brighter at the rim. The inner circle is drawn backwards, which
    // cuts a hole in the shape
    const body = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
    body.addColorStop(0, `rgba(${COLORS.violet}, 0.05)`);
    body.addColorStop(0.7, `rgba(${COLORS.violet}, 0.5)`);
    body.addColorStop(1, `rgba(${COLORS.violet}, 1)`);
    ctx.globalAlpha = fade;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, outer, 0, TAU);
    ctx.moveTo(inner, 0);
    ctx.arc(0, 0, inner, 0, TAU, true);
    ctx.fill();

    // Impact flash, limited to the disc rather than the whole screen
    if (progress < FLASH) {
      ctx.globalAlpha = (1 - progress / FLASH) * 0.8;
      ctx.fillStyle = "#fff";
      ctx.fill();
    }

    // Crisp rim
    ctx.beginPath();
    ctx.arc(0, 0, outer, 0, TAU);
    neonStroke(ctx, COLORS.violet, unit * 0.005 * fade, fade);

    // Shockwaves racing ahead of the disc
    for (let i = 0; i < 2; i++) {
      const reach = easeOut(progress, 4 - i) * (0.2 - i * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, outer + unit * reach, 0, TAU);
      neonStroke(ctx, COLORS.violet, unit * 0.002, fade ** 2 * (0.7 - i * 0.3));
    }
  });

export const Kick = () => {
  return <p>Hello</p>;
};
