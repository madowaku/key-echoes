import { listen } from "@tauri-apps/api/event";
import type { RawKeyEvent, UnsubscribeInput } from "./keyEventTypes";

export type InputAdapter = {
  id: "browser" | "tauri";
  label: string;
  subscribe: (handler: (event: RawKeyEvent) => void) => Promise<UnsubscribeInput> | UnsubscribeInput;
};

export type TauriKeyPayload = {
  code: string;
  key: string;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  repeat: boolean;
};

export const browserInputAdapter: InputAdapter = {
  id: "browser",
  label: "Browser focus",
  subscribe(handler) {
    const onKeyDown = (event: KeyboardEvent) => {
      handler({
        code: event.code || event.key,
        key: event.key,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        metaKey: event.metaKey,
        repeat: event.repeat,
        source: "browser",
        originalEvent: event,
      });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  },
};

export const tauriInputAdapter: InputAdapter = {
  id: "tauri",
  label: "Desktop global",
  async subscribe(handler) {
    if (!isTauriRuntime()) return () => undefined;

    const unlisten = await listen<TauriKeyPayload>("key-echoes://key-down", (event) => {
      handler({
        ...event.payload,
        code: event.payload.code || event.payload.key,
        source: "tauri",
      });
    });

    return unlisten;
  },
};

export function isTauriRuntime() {
  return "__TAURI_INTERNALS__" in window;
}
