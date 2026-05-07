import type { SoundTheme } from "./types";
import { codeHash, envelope, roleWeight } from "./utils";

const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];

export const pentatonicTheme: SoundTheme = {
  id: "pentatonic",
  label: "Pentatonic",
  play: ({ audio, master, event, combo, volume }) => {
    const output = audio.createGain();
    output.connect(master);

    const hash = codeHash(event.code);
    const commonKeyOffset = event.role === "letter" ? 0 : 2;
    const freq = scale[(hash + commonKeyOffset) % scale.length];
    const osc = audio.createOscillator();
    osc.type = event.role === "space" ? "triangle" : "sine";
    osc.frequency.value = event.role === "backspace" ? freq * 0.5 : freq;

    const bell = audio.createOscillator();
    bell.type = "sine";
    bell.frequency.value = freq * 2.01;

    const gain = audio.createGain();
    const bellGain = audio.createGain();
    osc.connect(gain).connect(output);
    bell.connect(bellGain).connect(output);

    const comboLift = combo.count >= 10 ? 1.18 : 1;
    envelope(audio, gain, 0.075 * volume * roleWeight(event.role) * comboLift, 0.008, 0.18);
    envelope(audio, bellGain, 0.018 * volume, 0.004, 0.11);
    osc.start();
    bell.start();
    osc.stop(audio.currentTime + 0.22);
    bell.stop(audio.currentTime + 0.14);
  },
};
