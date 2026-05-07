export type KeyRole =
  | "letter"
  | "number"
  | "space"
  | "enter"
  | "backspace"
  | "modifier"
  | "arrow"
  | "escape"
  | "symbol"
  | "shortcut";

export type ShortcutName =
  | "Copy Echo"
  | "Paste Echo"
  | "Save Pulse"
  | "Rewind Echo"
  | "Full Sweep"
  | "Shift Gate"
  | "System Break";

export type ClassifiedKeyEvent = {
  code: string;
  label: string;
  displayLabel: string;
  role: KeyRole;
  shortcutName?: ShortcutName;
  timestamp: number;
  repeat: boolean;
};

export type RawKeyEvent = {
  code: string;
  key: string;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  source: "browser" | "tauri";
  originalEvent?: KeyboardEvent;
};

export type UnsubscribeInput = () => void;
