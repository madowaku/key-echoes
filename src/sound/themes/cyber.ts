import type { SoundTheme } from "./types";
import { codeHash, envelope, roleWeight } from "./utils";

export const cyberTheme: SoundTheme = {
  id: "cyber",
  label: "Cyber",
  play: ({ audio, master, event, combo, volume }) => {
    const output = audio.createGain();
    output.connect(master);

    const hash = codeHash(event.code);
    const base = event.role === "modifier" ? 150 : 520 + (hash % 420);
    const osc = audio.createOscillator();
    osc.type = event.role === "shortcut" ? "square" : "sawtooth";
    osc.frequency.setValueAtTime(base * (event.role === "space" ? 0.62 : 1), audio.currentTime);
    osc.frequency.exponentialRampToValueAtTime(base * 1.8, audio.currentTime + 0.045);

    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = combo.count >= 10 ? 4200 : 2600;
    filter.Q.value = 5;

    const gain = audio.createGain();
    osc.connect(filter).connect(gain).connect(output);
    envelope(audio, gain, 0.085 * volume * roleWeight(event.role), 0.003, 0.075);
    osc.start();
    osc.stop(audio.currentTime + 0.09);

    if (event.role === "shortcut" || combo.count >= 20) {
      const chirp = audio.createOscillator();
      chirp.type = "sine";
      chirp.frequency.setValueAtTime(1200, audio.currentTime);
      chirp.frequency.exponentialRampToValueAtTime(260, audio.currentTime + 0.11);
      const chirpGain = audio.createGain();
      chirp.connect(chirpGain).connect(output);
      envelope(audio, chirpGain, 0.055 * volume, 0.002, 0.12);
      chirp.start();
      chirp.stop(audio.currentTime + 0.13);
    }
  },
};
