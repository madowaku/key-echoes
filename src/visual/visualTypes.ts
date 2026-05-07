import type { ClassifiedKeyEvent } from "../input/keyEventTypes";
import type { ComboState } from "../input/comboTracker";
import type { VisualTheme } from "../app/settings/settingsTypes";

export type VisualEcho = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  createdAt: number;
  life: number;
  role: ClassifiedKeyEvent["role"];
  label: string;
  shortcutName?: string;
  accentText?: string;
  combo: ComboState;
  hue: number;
};

export type RenderState = {
  echoes: VisualEcho[];
  theme: VisualTheme;
  intensity: number;
  particleAmount: number;
  showLabels: boolean;
  statsByCode: Record<string, number>;
};
