use rdev::{listen, Event, EventType, Key};
use serde::Serialize;
use std::{
    collections::HashSet,
    sync::{Arc, Mutex},
    thread,
};
use tauri::{AppHandle, Emitter};

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct KeyEchoPayload {
    code: String,
    key: String,
    ctrl_key: bool,
    shift_key: bool,
    alt_key: bool,
    meta_key: bool,
    repeat: bool,
}

pub fn spawn_global_key_listener(app: AppHandle) {
    let pressed_keys = Arc::new(Mutex::new(HashSet::<Key>::new()));
    let pressed_keys_for_listener = Arc::clone(&pressed_keys);

    thread::spawn(move || {
        let callback = move |event: Event| {
            let Ok(mut pressed) = pressed_keys_for_listener.lock() else {
                return;
            };

            match event.event_type {
                EventType::KeyPress(key) => {
                    let repeat = pressed.contains(&key);
                    pressed.insert(key);
                    let payload = to_payload(key, &pressed, repeat);
                    let _ = app.emit("key-echoes://key-down", payload);
                }
                EventType::KeyRelease(key) => {
                    pressed.remove(&key);
                }
                _ => {}
            }
        };

        if let Err(error) = listen(callback) {
            eprintln!("global key listener failed: {error:?}");
        }
    });
}

fn to_payload(key: Key, pressed: &HashSet<Key>, repeat: bool) -> KeyEchoPayload {
    KeyEchoPayload {
        code: code_for_key(key),
        key: label_for_key(key),
        ctrl_key: pressed.contains(&Key::ControlLeft) || pressed.contains(&Key::ControlRight),
        shift_key: pressed.contains(&Key::ShiftLeft) || pressed.contains(&Key::ShiftRight),
        alt_key: pressed.contains(&Key::Alt) || pressed.contains(&Key::AltGr),
        meta_key: pressed.contains(&Key::MetaLeft) || pressed.contains(&Key::MetaRight),
        repeat,
    }
}

fn code_for_key(key: Key) -> String {
    match key {
        Key::Space => "Space".into(),
        Key::Return => "Enter".into(),
        Key::Backspace => "Backspace".into(),
        Key::Escape => "Escape".into(),
        Key::ShiftLeft | Key::ShiftRight => "Shift".into(),
        Key::ControlLeft | Key::ControlRight => "Control".into(),
        Key::Alt | Key::AltGr => "Alt".into(),
        Key::MetaLeft | Key::MetaRight => "Meta".into(),
        Key::UpArrow => "ArrowUp".into(),
        Key::DownArrow => "ArrowDown".into(),
        Key::LeftArrow => "ArrowLeft".into(),
        Key::RightArrow => "ArrowRight".into(),
        _ => format!("{key:?}"),
    }
}

fn label_for_key(key: Key) -> String {
    match key {
        Key::Space => " ".into(),
        Key::Return => "Enter".into(),
        Key::Backspace => "Backspace".into(),
        Key::Escape => "Escape".into(),
        Key::ShiftLeft | Key::ShiftRight => "Shift".into(),
        Key::ControlLeft | Key::ControlRight => "Control".into(),
        Key::Alt | Key::AltGr => "Alt".into(),
        Key::MetaLeft | Key::MetaRight => "Meta".into(),
        Key::UpArrow => "ArrowUp".into(),
        Key::DownArrow => "ArrowDown".into(),
        Key::LeftArrow => "ArrowLeft".into(),
        Key::RightArrow => "ArrowRight".into(),
        _ => format!("{key:?}").trim_start_matches("Key").to_string(),
    }
}
