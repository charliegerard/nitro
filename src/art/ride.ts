import { COLORS, TAU, easeOut, glow, neonStroke, onStage } from "./shared";
import type { DrawAnimation } from "./shared";

const ARMS = 5;
const ORBITS = 13;

// Ride: a spiral galaxy of orbiting light around a bright bell
export const drawRide: DrawAnimation = (ctx, width, height, progress) =>
  onStage(ctx, width, height, (unit) => {
    const fade = 1 - progress;
    const eased = easeOut(progress);

    glow(ctx, unit * 0.22, COLORS.gold, fade ** 2 * 0.5);

    // Bell
    ctx.beginPath();
    ctx.arc(0, 0, unit * (0.035 + eased * 0.01), 0, TAU);
    neonStroke(ctx, COLORS.gold, unit * (0.0015 + fade ** 3 * 0.005), fade);

    for (let orbit = 0; orbit < ORBITS; orbit++) {
      const t = (orbit + 1) / ORBITS; // close to 0 at the bell, 1 at the edge
      const radius = unit * (0.05 + t * (0.08 + eased * 0.22));
      const trail = 0.1 + fade ** 2 * 0.5;
      // The light travels outwards, so the outer orbits appear slightly later
      const appear = easeOut((progress - t * 0.12) * 12);

      ctx.beginPath();
      for (let arm = 0; arm < ARMS; arm++) {
        const angle = (arm / ARMS) * TAU + t * 2.4 + eased * (2.2 - t);
        ctx.moveTo(
          Math.cos(angle - trail) * radius,
          Math.sin(angle - trail) * radius,
        );
        ctx.arc(0, 0, radius, angle - trail, angle);
      }
      neonStroke(
        ctx,
        COLORS.gold,
        unit * (0.0012 + t * 0.0018),
        fade ** 1.4 * appear * (1 - t * 0.4),
      );
    }
  });
