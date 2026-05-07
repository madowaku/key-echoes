import type { ClassifiedKeyEvent } from "../input/keyEventTypes";
import type { ComboState } from "../input/comboTracker";
import type { SoundThemeName } from "./themes/types";
import { mechanicalTheme } from "./themes/mechanical";
import { cyberTheme } from "./themes/cyber";
import { pentatonicTheme } from "./themes/pentatonic";
import { fighterTheme } from "./themes/fighter";

const themes = {
  mechanical: mechanicalTheme,
  cyber: cyberTheme,
  pentatonic: pentatonicTheme,
  fighter: fighterTheme,
};

export class AudioEngine {
  private audio?: AudioContext;
  private master?: GainNode;

  async play(event: ClassifiedKeyEvent, combo: ComboState, themeName: SoundThemeName, volume: number) {
    const audio = this.ensureAudio();
    if (audio.state === "suspended") await audio.resume();

    const normalizedVolume = Math.max(0, Math.min(1, volume));
    this.master!.gain.setTargetAtTime(normalizedVolume, audio.currentTime, 0.01);

    const frequencyBias = this.frequencyBias(event.code);
    themes[themeName].play({
      audio,
      master: this.master!,
      event,
      combo,
      volume: normalizedVolume,
      frequencyBias,
    });
  }

  private ensureAudio() {
    if (!this.audio) {
      this.audio = new AudioContext({ latencyHint: "interactive" });
      this.master = this.audio.createGain();
      this.master.gain.value = 0.4;
      this.master.connect(this.audio.destination);
    }
    return this.audio;
  }

  private frequencyBias(code: string) {
    const common = new Set(["KeyE", "KeyA", "KeyS", "KeyT", "KeyI", "KeyO", "KeyN", "Space"]);
    return common.has(code) ? -0.35 : 0.2;
  }
}
