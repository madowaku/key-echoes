import { detectShortcut } from "./shortcutDetector";
import type { ClassifiedKeyEvent, KeyRole, RawKeyEvent } from "./keyEventTypes";

const modifierKeys = new Set(["Shift", "Control", "Alt", "Meta"]);
const symbolicLabels: Record<string, string> = {
  Space: "Space",
  Enter: "Enter",
  Backspace: "Backspace",
  Escape: "Esc",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
};

export function classifyKeyEvent(event: RawKeyEvent, privacyMode: boolean): ClassifiedKeyEvent {
  const shortcutName = detectShortcut(event);
  const role = shortcutName ? "shortcut" : classifyRole(event);
  const label = symbolicLabels[event.code] ?? event.key;
  const displayLabel = privacyMode && role === "letter" ? "Letter" : normalizeLabel(label, role);

  return {
    code: event.code || event.key,
    label: normalizeLabel(label, role),
    displayLabel: shortcutName ?? displayLabel,
    role,
    shortcutName,
    timestamp: performance.now(),
    repeat: event.repeat,
  };
}

function classifyRole(event: RawKeyEvent): KeyRole {
  if (event.code === "Space") return "space";
  if (event.key === "Enter") return "enter";
  if (event.key === "Backspace") return "backspace";
  if (event.key === "Escape") return "escape";
  if (modifierKeys.has(event.key)) return "modifier";
  if (event.key.startsWith("Arrow")) return "arrow";
  if (/^Key[A-Z]$/.test(event.code)) return "letter";
  if (/^(Digit|Numpad)\d$/.test(event.code)) return "number";
  return "symbol";
}

function normalizeLabel(label: string, role: KeyRole): string {
  if (role === "letter") return label.toUpperCase();
  if (label === " ") return "Space";
  if (label.length > 14) return label.slice(0, 14);
  return label;
}
