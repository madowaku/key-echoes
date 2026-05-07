import type { SoundTheme } from "./types";
import { envelope, makeNoiseBuffer } from "./utils";

export const fighterTheme: SoundTheme = {
  id: "fighter",
  label: "Fighter",
  play: ({ audio, master, event, combo, volume }) => {
    const output = audio.createGain();
    output.connect(master);

    const punch = audio.createBufferSource();
    punch.buffer = makeNoiseBuffer(audio, event.role === "enter" ? 0.12 : 0.055);
    const filter = audio.createBiquadFilter();
    filter.type = event.role === "backspace" ? "lowpass" : "bandpass";
    filter.frequency.value = event.role === "enter" ? 520 : 900 + Math.min(combo.count, 30) * 22;
    filter.Q.value = event.role === "enter" ? 2 : 7;
    const gain = audio.createGain();
    punch.connect(filter).connect(gain).connect(output);
    envelope(audio, gain, (event.role === "enter" ? 0.22 : 0.14) * volume, 0.002, 0.085);
    punch.start();
    punch.stop(audio.currentTime + 0.14);

    if (combo.count === 5 || combo.count === 10 || combo.count === 20 || event.role === "shortcut") {
      const announcer = audio.createOscillator();
      announcer.type = "square";
      announcer.frequency.value = combo.count >= 20 ? 180 : 240;
      const announcerGain = audio.createGain();
      announcer.connect(announcerGain).connect(output);
      envelope(audio, announcerGain, 0.06 * volume, 0.006, 0.16);
      announcer.start();
      announcer.stop(audio.currentTime + 0.18);
    }
  },
};
