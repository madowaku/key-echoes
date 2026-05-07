import { listen } from "@tauri-apps/api/event";
import { isTauriRuntime } from "../input/inputAdapters";
import type { Settings } from "./settings/settingsTypes";

export type TrayCommand = "show" | "hide" | "toggle-mute" | "quit";

export async function subscribeTrayCommands(
  updateSettings: (updater: (settings: Settings) => Settings) => void,
) {
  if (!isTauriRuntime()) return () => undefined;

  return listen<TrayCommand>("key-echoes://tray-command", (event) => {
    if (event.payload === "toggle-mute") {
      updateSettings((settings) => ({ ...settings, muted: !settings.muted }));
    }
  });
}
