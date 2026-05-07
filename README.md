# Key Echoes

Every keystroke leaves an echo.

Key Echoes is a keyboard-reactive soundscape prototype. It turns key events into short Web Audio sounds and canvas-based visual echoes while keeping typed content private.

## Current MVP

- React + TypeScript + Vite app shell
- First-run onboarding with focus/listening state
- Low-latency Web Audio synthesis
- Sound themes: Mechanical, Cyber, Pentatonic, Fighter
- Visual themes: Ripple, Neon Pulse, Constellation, Minimal HUD
- Combo tracking and shortcut accents
- Constellation mode with brighter frequent-key stars and shortcut meteor trails
- Input sky summary cards for brightest star, dominant motion, and latest accent
- Visual render guard so canvas errors do not take down the whole app
- Preset cards: Focus Mechanical, Neon Gamer, Typing Music, Desk Dojo
- `Test Echo` button for instant sound/visual verification
- Preset click previews that immediately play the selected mode's feel
- Shortcut burst previews for actions such as Save Pulse
- Local settings persistence
- Local statistics by key category and key code
- Privacy mode that hides letter labels
- Optional local stats saving toggle
- Privacy status chips and in-panel Clear stats action

## Browser Limitations

The browser prototype reacts to key events while the page is focused. It cannot listen globally across the OS and it cannot live in the system tray. Some browser shortcuts may still be reserved by the browser or operating system.

## Desktop/Tauri Mode

The repository now includes a Tauri v2 shell in `src-tauri`.

Desktop pieces:

- System tray menu: Show, Hide, Mute / Unmute, Quit
- Rust global key listener in `src-tauri/src/input_listener.rs`
- Tauri event bridge: `key-echoes://key-down`
- React desktop adapter: `src/input/inputAdapters.ts`
- Tray command bridge: `src/app/tauriTrayBridge.ts`
- Bundle icons in `src-tauri/icons`

The desktop app sends key code/category-style events to the existing React sound and visual engines. The React modules stay shared between Browser MVP and Desktop mode.

## Run

```powershell
npm install
npm run dev -- --port 5173
```

Open `http://127.0.0.1:5173`, click the preview, then type.

## Build

```powershell
npm run build
```

## Desktop Run

Tauri requires Rust and Cargo. Install the Rust toolchain first, then run:

```powershell
npm run tauri:dev
```

On Windows, Tauri also needs the MSVC linker from Visual Studio Build Tools with the C++ workload. Check:

```powershell
rustc --version
cargo --version
where link
```

If `where link` fails, install Visual Studio Build Tools and include `Microsoft.VisualStudio.Workload.VCTools`.

Detailed Windows setup notes are in `docs/desktop-setup.md`.

Build a desktop bundle:

```powershell
npm run tauri:build
```

## Privacy

Key Echoes does not store what you type.

Saved locally:

- Settings
- Key category counts, when local stats are enabled
- Key code counts such as `KeyA` or `Space`, when local stats are enabled
- Aggregate echo totals, when local stats are enabled

Not saved:

- Typed text
- Words
- Sentences
- Clipboard contents

The reset button clears local stats. Privacy mode hides letter labels in the visual layer. The Save local stats toggle can stop new key category/code/count updates entirely while keeping sound and visual reactions active.

## Module Boundaries

The React MVP keeps the future Tauri migration points separate:

- `src/input`: key classification, shortcut detection, combo tracking
- `src/sound`: Web Audio engine and sound themes
- `src/visual`: canvas echo generation and render themes
- `src/storage`: local settings and stats repositories
- `src/app/settings/presetDefinitions.ts`: reusable preset definitions
- `src/input/inputAdapters.ts`: BrowserInputAdapter and TauriInputAdapter

The expected Tauri adapters are:

- `keyboardSource`: browser `keydown` or Tauri global input events
- `settingsRepository`: replace or wrap `localStorage`
- `statsRepository`: keep local-only aggregate statistics

## Next

- Install Rust locally and verify `npm run tauri:dev`
- Confirm global input behavior on Windows
- Update tray mute label dynamically
- Startup launch setting
- Desktop-safe shortcut handling

## Assets

Web and desktop icon notes are in `docs/assets.md`.
