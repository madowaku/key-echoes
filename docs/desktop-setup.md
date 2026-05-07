# Desktop Setup

This note is for resuming Tauri desktop verification on Windows.

## Requirements

- Node.js
- Rust toolchain
- Visual Studio Build Tools with C++ workload
- Project dependencies from `npm install`

## Check Environment

```powershell
node --version
npm --version
rustc --version
cargo --version
where link
```

`where link` must find the MSVC linker. If it does not, install Visual Studio Build Tools and include:

```text
Microsoft.VisualStudio.Workload.VCTools
```

If the current terminal cannot see Rust after installation, add Cargo to the session path:

```powershell
$env:Path="$env:USERPROFILE\.cargo\bin;$env:Path"
```

## Verify Browser MVP

```powershell
npm install
npm run build
npm run dev -- --port 5173
```

Open `http://127.0.0.1:5173`.

## Verify Desktop Shell

```powershell
npm run tauri:dev
```

Initial success criteria:

- App window opens
- Key Echoes icon appears in the taskbar/tray
- Tray menu shows Show, Hide, Mute / Unmute, Quit
- React UI renders normally
- Status reads `Input: Desktop adapter` or `Desktop global input`

## Verify Global Input

After the shell starts:

- Type while the app window is focused
- Type in another app
- Confirm Key Echoes still reacts
- Confirm local stats increase without storing typed text

## Known Notes

- First Cargo build can take several minutes.
- Browser mode depends on page focus.
- Desktop mode uses the Rust global key listener and sends `key-echoes://key-down` events to React.
- Privacy mode hides letter labels, but aggregate key code counts are still local stats.
