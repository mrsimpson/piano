// Adapter: the microphone as an instrument for practising. Keeps no recording.
import { EarError } from "../../acoustic-test/ear.ts";
import type { Instrument } from "../../practice-room/instrument.ts";
import { createMicrophone } from "./microphone.ts";

export function createListeningPiano(devices: MediaDevices | undefined): Instrument {
  const ear = createMicrophone(devices, { keepsRecording: false });
  return {
    async open() {
      try {
        await ear.open();
        return undefined;
      } catch (error) {
        return error instanceof EarError ? error.problem : "unsupported";
      }
    },
    hearSilence: (ms) => ear.hearSilence(ms),
    onSounded(callback) {
      ear.onHeard(({ strengths, ms }) => callback({ strengths, at: Math.round(1000 * ear.position() - ms) }));
    },
    close: () => ear.close(),
  };
}
