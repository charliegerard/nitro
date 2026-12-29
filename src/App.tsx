import { useEffect, useRef } from "react";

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

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hits = useRef(new Map<AnimationName, number>());

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = () => {
      const { innerWidth: w, innerHeight: h } = window;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);

      const now = performance.now();
      hits.current.forEach((start, name) => {
        const progress = (now - start) / DURATION;
        if (progress >= 1) hits.current.delete(name);
        else animations[name](ctx, w, h, progress);
      });

      frame = requestAnimationFrame(render);
    };

    resize();
    render();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return; // ignore auto-repeat while held
      if (e.key === "Enter") hits.current.set("kick", performance.now());
      if (e.key === "a") hits.current.set("hihat", performance.now());
      if (e.key === " ") hits.current.set("tom3", performance.now());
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

  const noteOn = (note, velocity) => {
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
        hits.current.set("snare", performance.now());
        break;
      case 42: // closed hi-hat
        hits.current.set("hihat", performance.now());
        break;
      case 49: // crash
        hits.current.set("crash", performance.now());
        break;
      case 51: // ride
        hits.current.set("ride", performance.now());
        break;
      case 48: // tom 1
        hits.current.set("tom1", performance.now());
        break;
      case 45: // tom 2
        hits.current.set("tom2", performance.now());
        break;
      case 43: // tom 3
        hits.current.set("tom3", performance.now());
        break;
      case 36: // kick drum
        hits.current.set("kick", performance.now());
        break;
      default:
        break;
    }
  };

  const noteOff = (note) => {};

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}
      />
    </>
  );
}

export default App;
