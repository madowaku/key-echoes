use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    App, Emitter, Manager,
};

pub fn create_tray(app: &mut App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Show", true, None::<&str>)?;
    let hide = MenuItem::with_id(app, "hide", "Hide", true, None::<&str>)?;
    let mute = MenuItem::with_id(app, "toggle-mute", "Mute / Unmute", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show, &hide, &mute, &quit])?;
    let icon = Image::from_bytes(include_bytes!("../icons/icon.png"))?;

    TrayIconBuilder::new()
        .icon(icon)
        .tooltip("Key Echoes")
        .menu(&menu)
        .menu_on_left_click(true)
        .build(app)?;

    app.on_menu_event(|app, event| match event.id().as_ref() {
        "show" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
            let _ = app.emit("key-echoes://tray-command", "show");
        }
        "hide" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.hide();
            }
            let _ = app.emit("key-echoes://tray-command", "hide");
        }
        "toggle-mute" => {
            let _ = app.emit("key-echoes://tray-command", "toggle-mute");
        }
        "quit" => {
            let _ = app.emit("key-echoes://tray-command", "quit");
            app.exit(0);
        }
        _ => {}
    });

    Ok(())
}
