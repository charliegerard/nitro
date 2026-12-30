import { clamp } from "./art/shared";

// Set in the .env file
const BRIDGE_URL = import.meta.env.VITE_HUE_BRIDGE_URL;
const AUTH_KEY = import.meta.env.VITE_HUE_AUTH_KEY;
const LIGHTS_URL = `${BRIDGE_URL}/api/${AUTH_KEY}/lights`;

const LIGHT_NAMES = ["Drum lights", "Hue lightstrip"];

// The bridge handles about 10 light commands per second, so with 2 lights
// each one can be updated every 200ms
const MIN_INTERVAL = 200;
const MIN_BRIGHTNESS = 40;
const MAX_BRIGHTNESS = 254;

// More saturated versions of the animation colours ("r, g, b"), because pale
// colours look white on real lights. Keeping one channel at 0 avoids that
const DRUM_COLORS = {
  kick: "150, 0, 255", // violet
  hihat: "180, 0, 255", // purple (the animation's ice blue looks white)
  snare: "255, 0, 90", // rose
  tom1: "0, 40, 255", // blue
  tom2: "0, 255, 90", // teal
  tom3: "255, 60, 0", // ember
  crash: "255, 150, 0", // gold
  ride: "255, 150, 0", // gold
};

type LightState = { xy: [number, number]; bri: number };

let lightIds: string[] = [];
let turnedOn = false;
let pending: LightState | null = null;
let sending = false;

// Hue lights use CIE xy colours instead of RGB
const toXY = (color: string): [number, number] => {
  const [r, g, b] = color.split(",").map((channel) => {
    const value = Number(channel) / 255;
    return value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92;
  });
  const x = r * 0.4124 + g * 0.3576 + b * 0.1805;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = r * 0.0193 + g * 0.1192 + b * 0.9505;
  const total = x + y + z;
  return [x / total, y / total];
};

// The bridge answers with a 200 status even when a request fails
const checkForErrors = (data: unknown) => {
  if (!Array.isArray(data)) return;
  const failed = data.find((item) => item.error);
  if (failed) throw new Error(failed.error.description);
};

export const connectLights = async () => {
  try {
    const response = await fetch(LIGHTS_URL);
    const data = await response.json();
    checkForErrors(data);

    const lights = Object.entries(data as Record<string, { name: string }>);
    lightIds = lights
      .filter(([, light]) => LIGHT_NAMES.includes(light.name))
      .map(([id]) => id);

    for (const name of LIGHT_NAMES) {
      if (!lights.some(([, light]) => light.name === name)) {
        console.warn(`Hue light "${name}" not found`);
      }
    }
  } catch (error) {
    console.error("Could not connect to the Hue lights", error);
  }
};

const updateLight = async (id: string, state: LightState) => {
  const response = await fetch(`${LIGHTS_URL}/${id}/state`, {
    method: "PUT",
    body: JSON.stringify({
      ...(turnedOn ? {} : { on: true }),
      ...state,
      transitiontime: 0, // change instantly instead of fading
    }),
  });
  checkForErrors(await response.json());
};

const sendPending = async () => {
  if (sending) return;
  sending = true;

  while (pending) {
    const state = pending;
    pending = null;
    const wait = new Promise((resolve) => setTimeout(resolve, MIN_INTERVAL));
    const results = await Promise.allSettled(
      lightIds.map((id) => updateLight(id, state)),
    );
    const failures = results.filter((result) => result.status === "rejected");
    failures.forEach(({ reason }) =>
      console.error("Could not update a Hue light", reason),
    );
    if (failures.length === 0) turnedOn = true;
    await wait;
  }

  sending = false;
};

// During fast playing only the latest hit is kept, so the lights never lag
// behind. The harder the hit, the brighter the light. `strength` is 0 to 1
export const lightHit = (name: keyof typeof DRUM_COLORS, strength: number) => {
  if (lightIds.length === 0) return;
  pending = {
    xy: toXY(DRUM_COLORS[name]),
    bri: Math.round(
      MIN_BRIGHTNESS + clamp(strength) * (MAX_BRIGHTNESS - MIN_BRIGHTNESS),
    ),
  };
  sendPending();
};
