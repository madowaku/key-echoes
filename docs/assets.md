# Assets

Generated Key Echoes assets live in `public` and `src-tauri/icons`.

## Web Assets

- `public/favicon-32.png`
- `public/favicon-192.png`
- `public/apple-touch-icon.png`
- `public/site.webmanifest`
- `public/assets/key-echoes-ogp.png`
- `public/assets/key-echoes-icon-1024.png`

`index.html` references the favicon, web manifest, Open Graph image, and Twitter card image.

## Tauri Assets

- `src-tauri/icons/icon.ico`
- `src-tauri/icons/icon.png`
- `src-tauri/icons/32x32.png`
- `src-tauri/icons/128x128.png`
- `src-tauri/icons/128x128@2x.png`
- Windows Store logo sizes under `src-tauri/icons`

`src-tauri/tauri.conf.json` references the bundle icons.

`src-tauri/src/tray.rs` embeds `src-tauri/icons/icon.png` for the system tray icon.

## Regeneration

The source design is:

```text
public/assets/key-echoes-icon-1024.png
```

Use that file to regenerate favicon, Tauri PNG sizes, and `.ico` if the brand mark changes.
