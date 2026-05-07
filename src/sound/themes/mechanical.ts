import type { SoundTheme } from "./types";
import { envelope, makeNoiseBuffer, roleWeight } from "./utils";

export const mechanicalTheme: SoundTheme = {
  id: "mechanical",
  label: "Mechanical",
  play: ({ audio, master, event, combo, volume, frequencyBias }) => {
    const output = audio.createGain();
    output.connect(master);

    const click = audio.createBufferSource();
    click.buffer = makeNoiseBuffer(audio, 0.035);
    const clickFilter = audio.createBiquadFilter();
    clickFilter.type = "bandpass";
    clickFilter.frequency.value = event.role === "backspace" ? 950 : 1450 + frequencyBias * 300;
    clickFilter.Q.value = 8;

    const clickGain = audio.createGain();
    click.connect(clickFilter).connect(clickGain).connect(output);
    envelope(audio, clickGain, 0.16 * volume * roleWeight(event.role), 0.002, 0.045);
    click.start();
    click.stop(audio.currentTime + 0.05);

    const thock = audio.createOscillator();
    thock.type = "triangle";
    thock.frequency.value = event.role === "space" ? 92 : 128 + frequencyBias * 24;
    const thockGain = audio.createGain();
    thock.connect(thockGain).connect(output);
    envelope(audio, thockGain, 0.045 * volume * (combo.count >= 10 ? 1.18 : 1), 0.004, 0.075);
    thock.start();
    thock.stop(audio.currentTime + 0.1);
  },
};
