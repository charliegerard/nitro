import { useEffect, useRef, useState } from "react";

import "./App.css";
import { drawKick } from "./art/kick";
import { drawHiHat } from "./art/hihat";
import { drawSnare } from "./art/snare";
import { drawTom1 } from "./art/tom1";
import { drawTom2 } from "./art/tom2";
import { drawTom3 } from "./art/tom3";
import { drawCrash } from "./art/crash";
import { drawRide } from "./art/ride";

const DURATION = 400;
const MAX_VELOCITY = 130;
const MAX_TRAIL = 1600; // ms a trail lasts after the hardest possible hit
const animations = {
  kick: drawKick,
  hihat: drawHiHat,
  snare: drawSnare,
  tom1: drawTom1,
  tom2: drawTom2,
  tom3: drawTom3,
  crash: drawCrash,
  ride: drawRide,
};
type AnimationName = keyof typeof animations;
type Hit = { start: number; trail: number };

const createLayer = () => document.createElement("canvas").getContext("2d")!;

export const App = () => {
  const [appStarted, setAppStarted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hits = useRef(new Map<AnimationName, Hit>());

  // The harder the hit, the longer its trail takes to disappear
  const hit = (name: AnimationName, velocity: number) => {
    const strength = Math.min(1, Math.max(0, velocity / MAX_VELOCITY));
    hits.current.set(name, {
      start: performance.now(),
      trail: strength * MAX_TRAIL,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    if (!ctx) return;

    // Each drum keeps its trail on its own layer, so they fade independently
    const layers = new Map<AnimationName, CanvasRenderingContext2D>();
    const scratch = createLayer(); // holds the current frame of one drum

    const fitToScreen = (target: CanvasRenderingContext2D) => {
      const dpr = window.devicePixelRatio || 1;
      target.canvas.width = window.innerWidth * dpr;
      target.canvas.height = window.innerHeight * dpr;
      target.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resize = () => {
      [ctx, scratch, ...layers.values()].forEach(fitToScreen);
    };

    const getLayer = (name: AnimationName) => {
      let layer = layers.get(name);
      if (!layer) {
        layer = createLayer();
        fitToScreen(layer);
        layers.set(name, layer);
      }
      return layer;
    };

    let last = performance.now();

    const render = () => {
      const { innerWidth: w, innerHeight: h } = window;
      const now = performance.now();
      const delta = now - last;
      last = now;

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      // ctx.fillStyle = "#000";
      ctx.fillStyle = "#171717";
      ctx.fillRect(0, 0, w, h);

      hits.current.forEach(({ start, trail }, name) => {
        const elapsed = now - start;
        const layer = getLayer(name);

        if (elapsed >= DURATION + trail) {
          layer.clearRect(0, 0, w, h);
          hits.current.delete(name);
          return;
        }

        // 1. Draw the current frame on its own
        scratch.fillStyle = "#000";
        scratch.fillRect(0, 0, w, h);
        if (elapsed < DURATION) {
          animations[name](scratch, w, h, elapsed / DURATION);
        }

        // 2. Darken the previous frames a little instead of erasing them.
        // Using the time since the last frame keeps the speed the same on
        // 60Hz and 120Hz screens
        const darken = 1 - Math.exp(-delta / Math.max(1, trail / 4));
        layer.globalCompositeOperation = "source-over";
        layer.fillStyle = `rgba(0, 0, 0, ${darken})`;
        layer.fillRect(0, 0, w, h);

        // 3. Add the current frame. "lighten" keeps the brightest pixel, so
        // the trail doesn't build up to white
        layer.globalCompositeOperation = "lighten";
        layer.drawImage(scratch.canvas, 0, 0, w, h);

        // 4. Show the layer, fading out completely by the end of the trail
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha =
          elapsed < DURATION ? 1 : 1 - (elapsed - DURATION) / trail;
        ctx.drawImage(layer.canvas, 0, 0, w, h);
      });

      frame = requestAnimationFrame(render);
    };

    resize();
    render();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return; // ignore auto-repeat while held
      // The keyboard has no velocity: hold Shift to test a hard hit
      const velocity = e.shiftKey ? MAX_VELOCITY : 30;

      if (e.key === "Enter") hit("kick", velocity);
      if (e.key.toLowerCase() === "a") hit("hihat", velocity);
      if (e.key === " ") hit("snare", velocity);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // useEffect(() => {
  //   navigator.requestMIDIAccess().then(
  //     (midiAccess) => {
  //       for (var input of midiAccess.inputs.values()) {
  //         input.onmidimessage = (midiMessage: {
  //           data: [number, number, number];
  //         }) => {
  //           var command = midiMessage.data[0];
  //           var note = midiMessage.data[1];
  //           var velocity =
  //             midiMessage.data.length > 2 ? midiMessage.data[2] : 0; // a velocity value might not be included with a noteOff command

  //           switch (command) {
  //             case 153: // noteOn
  //               if (velocity > 0) {
  //                 noteOn(note, velocity);
  //               } else {
  //                 noteOff(note);
  //               }
  //               break;
  //             case 248: // noteOff
  //               noteOff(note);
  //               break;
  //           }
  //         };
  //       }
  //     },
  //     () => {
  //       console.log("error");
  //     },
  //   );
  // }, []);

  const noteOn = (note: number, velocity: number) => {
    /*
                  38: snare
                  46: open hi-hat
                  49: crash
                  51: ride
                  48: tom 1
                  45: tom 2
                  43: tom 3
                  44: hi-hat pedal
                  36: kick
                  40: border snare
                  42: closed hi-hat
                  */

    switch (note) {
      case 38: // snare
        hit("snare", velocity);
        break;
      case 42: // closed hi-hat
        hit("hihat", velocity);
        break;
      case 49: // crash
        hit("crash", velocity);
        break;
      case 51: // ride
        hit("ride", velocity);
        break;
      case 48: // tom 1
        hit("tom1", velocity);
        break;
      case 45: // tom 2
        hit("tom2", velocity);
        break;
      case 43: // tom 3
        hit("tom3", velocity);
        break;
      case 36: // kick drum
        hit("kick", velocity);
        break;
      default:
        break;
    }
  };

  const noteOff = (note) => {};

  return (
    <>
      {!appStarted && (
        <section
          style={{
            width: "100%",
            height: "100%",
            position: "fixed",
            zIndex: 10,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div style={{ fontFamily: "Titillium Web" }}>
            <h1 style={{ color: "white", fontSize: "100px" }}>NITRO</h1>
            <p style={{ color: "white", fontSize: "20px" }}>
              WebMIDI project working with the Alesis Nitro Max electronic
              drumkit to trigger animations as you play.
            </p>
            <button
              style={{
                background: "none",
                border: "1px solid white",
                borderRadius: "5px",
                padding: "10px 15px",
                cursor: "pointer",
                fontSize: "15px",
              }}
              onClick={() => setAppStarted(true)}
            >
              Start
            </button>
          </div>
        </section>
      )}
      <canvas
        ref={canvasRef}
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}
      />
    </>
  );
};
