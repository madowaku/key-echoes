import type { ClassifiedKeyEvent } from "../../input/keyEventTypes";
import type { ComboState } from "../../input/comboTracker";

export type SoundThemeName = "mechanical" | "cyber" | "pentatonic" | "fighter";

export type SoundThemeContext = {
  audio: AudioContext;
  master: GainNode;
  event: ClassifiedKeyEvent;
  combo: ComboState;
  volume: number;
  frequencyBias: number;
};

export type SoundTheme = {
  id: SoundThemeName;
  label: string;
  play: (context: SoundThemeContext) => void;
};
