mod commands;
mod input_listener;
mod tray;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![commands::desktop_mode])
        .setup(|app| {
            tray::create_tray(app)?;
            input_listener::spawn_global_key_listener(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Key Echoes");
}
