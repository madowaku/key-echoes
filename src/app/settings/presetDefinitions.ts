import type { Settings } from "./settingsTypes";

export type PresetDefinition = {
  name: string;
  description: string;
  note: string;
  settings: Partial<Settings>;
};

export const presetDefinitions: PresetDefinition[] = [
  {
    name: "Focus Mechanical",
    description: "Quiet thocks and calm ripples for deep work.",
    note: "Mechanical / Ripple",
    settings: {
      soundTheme: "mechanical",
      visualTheme: "ripple",
      volume: 0.3,
      visualIntensity: 0.25,
      particleAmount: 0.35,
    },
  },
  {
    name: "Neon Gamer",
    description: "Sharp cyber pulses for streams and game-flavored typing.",
    note: "Cyber / Neon",
    settings: {
      soundTheme: "cyber",
      visualTheme: "neonPulse",
      volume: 0.45,
      visualIntensity: 0.6,
      particleAmount: 0.75,
    },
  },
  {
    name: "Typing Music",
    description: "Pentatonic notes turn typing into a tiny performance.",
    note: "Pentatonic / Stars",
    settings: {
      soundTheme: "pentatonic",
      visualTheme: "constellation",
      volume: 0.35,
      visualIntensity: 0.45,
      particleAmount: 0.6,
    },
  },
  {
    name: "Desk Dojo",
    description: "An imaginary fighter UI for combo-heavy keyboard energy.",
    note: "Fighter / HUD",
    settings: {
      soundTheme: "fighter",
      visualTheme: "minimalHud",
      volume: 0.5,
      visualIntensity: 0.65,
      particleAmount: 0.7,
    },
  },
];

export function findPreset(name: string) {
  return presetDefinitions.find((preset) => preset.name === name);
}

export function getActivePresetName(settings: Settings) {
  const active = presetDefinitions.find((preset) =>
    Object.entries(preset.settings).every(([key, value]) => settings[key as keyof Settings] === value),
  );

  return active?.name;
}
