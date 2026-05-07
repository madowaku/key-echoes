import type { ShortcutName } from "./keyEventTypes";

type ShortcutLikeEvent = Pick<KeyboardEvent, "key" | "ctrlKey" | "shiftKey" | "altKey">;

export function detectShortcut(event: ShortcutLikeEvent): ShortcutName | undefined {
  const key = event.key.toLowerCase();

  if (event.ctrlKey && event.shiftKey && key === "escape") return "System Break";
  if (event.altKey && key === "tab") return "Shift Gate";
  if (!event.ctrlKey) return undefined;

  if (key === "c") return "Copy Echo";
  if (key === "v") return "Paste Echo";
  if (key === "s") return "Save Pulse";
  if (key === "z") return "Rewind Echo";
  if (key === "a") return "Full Sweep";

  return undefined;
}
