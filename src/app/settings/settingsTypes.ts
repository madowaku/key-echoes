export type SoundTheme = "mechanical" | "cyber" | "pentatonic" | "fighter";
export type VisualTheme = "ripple" | "neonPulse" | "constellation" | "minimalHud";

export type Settings = {
  enabled: boolean;
  muted: boolean;
  showHud: boolean;
  privacyMode: boolean;
  saveLocalStats: boolean;
  soundTheme: SoundTheme;
  visualTheme: VisualTheme;
  volume: number;
  visualIntensity: number;
  particleAmount: number;
  startInTray: boolean;
  launchOnStartup: boolean;
};

export const defaultSettings: Settings = {
  enabled: true,
  muted: false,
  showHud: true,
  privacyMode: false,
  saveLocalStats: true,
  soundTheme: "cyber",
  visualTheme: "neonPulse",
  volume: 0.42,
  visualIntensity: 0.62,
  particleAmount: 0.68,
  startInTray: false,
  launchOnStartup: false,
};
