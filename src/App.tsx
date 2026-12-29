import { useEffect } from "react";

import "./App.css";

function App() {
  useEffect(() => {
    navigator.requestMIDIAccess().then(
      (midiAccess) => {
        for (var input of midiAccess.inputs.values()) {
          input.onmidimessage = (midiMessage: {
            data: [number, number, number];
          }) => {
            var command = midiMessage.data[0];
            var note = midiMessage.data[1];
            var velocity =
              midiMessage.data.length > 2 ? midiMessage.data[2] : 0; // a velocity value might not be included with a noteOff command

            switch (command) {
              case 153: // noteOn
                if (velocity > 0) {
                  noteOn(note, velocity);
                } else {
                  noteOff(note);
                }
                break;
              case 248: // noteOff
                noteOff(note);
                break;
            }
          };
        }
      },
      () => {
        console.log("error");
      },
    );
  }, []);

  const noteOn = (note, velocity) => {
    /*
                  38: snare
                  46: hi-hat
                  49: big symbal
                  51: rise
                  48: tom 1
                  45: tom 2
                  43: tom 3
                  44: hi-hat pedal
                  36: kick
                  40: border snare
                  */
  };

  const noteOff = (note) => {};

  return <></>;
}

export default App;
