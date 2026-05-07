import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, MousePointer2, Play, RotateCcw, Save, ShieldCheck, Trash2 } from "lucide-react";
import { AudioEngine } from "../sound/audioEngine";
import { ComboTracker, type ComboState } from "../input/comboTracker";
import { classifyKeyEvent } from "../input/keyClassifier";
import type { ClassifiedKeyEvent, RawKeyEvent } from "../input/keyEventTypes";
import { browserInputAdapter, isTauriRuntime, tauriInputAdapter } from "../input/inputAdapters";
import { createEcho, pruneEchoes } from "../visual/visualEngine";
import type { VisualEcho } from "../visual/visualTypes";
import { loadSettings, saveSettings } from "../storage/settingsStore";
import { getTopCode, getTopRole, loadStats, readableStatCode, recordKeyStat, resetStats, type KeyStats } from "../storage/statsStore";
import { SettingsPanel } from "./settings/SettingsPanel";
import { EchoCanvas } from "./hud/EchoCanvas";
import { findPreset, getActivePresetName, presetDefinitions } from "./settings/presetDefinitions";
import { subscribeTrayCommands } from "./tauriTrayBridge";

const shortcutHints = ["Ctrl+S: Save Pulse", "Ctrl+C: Copy Echo", "Ctrl+V: Paste Echo", "Ctrl+Z: Rewind Echo"];

export function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [stats, setStats] = useState<KeyStats>(loadStats);
  const [echoes, setEchoes] = useState<VisualEcho[]>([]);
  const [lastEvent, setLastEvent] = useState<ClassifiedKeyEvent | null>(null);
  const [combo, setCombo] = useState<ComboState>({ count: 0, tier: "idle" });
  const [isArmed, setIsArmed] = useState(false);
  const [hasWindowFocus, setHasWindowFocus] = useState(document.hasFocus());
  const [inputMode, setInputMode] = useState<"browser" | "tauri">(isTauriRuntime() ? "tauri" : "browser");
  const audioEngine = useMemo(() => new AudioEngine(), []);
  const comboTracker = useMemo(() => new ComboTracker(), []);
  const canvasMetrics = useRef({ width: 960, height: 540 });

  const triggerRawKeyEcho = useCallback(
    (event: RawKeyEvent, settingsOverride?: typeof settings) => {
      const effectiveSettings = settingsOverride ?? settings;
      if (!effectiveSettings.enabled) return;

      setHasWindowFocus(true);
      const classified = classifyKeyEvent(event, effectiveSettings.privacyMode);
      if (classified.shortcutName) event.originalEvent?.preventDefault();
      const nextCombo = comboTracker.push(performance.now());
      setCombo(nextCombo);
      setLastEvent(classified);
      if (effectiveSettings.saveLocalStats) {
        setStats((current) => recordKeyStat(current, classified));
      }
      setEchoes((current) => [
        ...pruneEchoes(current, performance.now()),
        createEcho(classified, nextCombo, canvasMetrics.current.width, canvasMetrics.current.height),
      ]);

      if (!effectiveSettings.muted) {
        void audioEngine.play(classified, nextCombo, effectiveSettings.soundTheme, effectiveSettings.volume);
      }
    },
    [audioEngine, comboTracker, settings],
  );

  const processRawKeyEvent = useCallback(
    (event: RawKeyEvent) => {
      if (event.originalEvent && isEditableTarget(event.originalEvent.target)) return;
      if (["F5", "F12"].includes(event.key)) return;
      triggerRawKeyEcho(event);
    },
    [triggerRawKeyEcho],
  );

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setEchoes((current) => pruneEchoes(current, performance.now()));
    }, 220);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const adapter = inputMode === "tauri" ? tauriInputAdapter : browserInputAdapter;
    let cleanup: undefined | (() => void);
    void Promise.resolve(adapter.subscribe(processRawKeyEvent)).then((unsubscribe) => {
      cleanup = unsubscribe;
    });

    return () => cleanup?.();
  }, [inputMode, processRawKeyEvent]);

  useEffect(() => {
    let cleanup: undefined | (() => void);
    void subscribeTrayCommands((updater) => setSettings((current) => updater(current))).then((unsubscribe) => {
      cleanup = unsubscribe;
    });
    return () => cleanup?.();
  }, []);

  useEffect(() => {
    const updateMetrics = () => {
      const preview = document.querySelector(".visual-stage");
      if (!preview) return;
      const rect = preview.getBoundingClientRect();
      canvasMetrics.current = { width: rect.width, height: rect.height };
    };
    updateMetrics();
    window.addEventListener("resize", updateMetrics);
    return () => window.removeEventListener("resize", updateMetrics);
  }, []);

  useEffect(() => {
    const onFocus = () => setHasWindowFocus(true);
    const onBlur = () => setHasWindowFocus(false);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const [topCode, topCodeCount] = getTopCode(stats) ?? [];
  const [topRole, topRoleCount] = getTopRole(stats) ?? [];
  const shortcutAccent = lastEvent?.shortcutName ?? "None yet";
  const activePresetName = getActivePresetName(settings);
  const applyPreset = (name: string) => {
    const preset = findPreset(name);
    if (!preset) return;
    const nextSettings = { ...settings, ...preset.settings };
    setSettings(nextSettings);
    setIsArmed(true);
    triggerRawKeyEcho(presetPreviewEvent(name, inputMode), nextSettings);
  };
  const triggerTestEcho = () => {
    setIsArmed(true);
    triggerRawKeyEcho({
      code: "Space",
      key: " ",
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      source: inputMode,
    });
  };
  const triggerSavePulse = () => {
    setIsArmed(true);
    triggerRawKeyEcho({
      code: "KeyS",
      key: "s",
      ctrlKey: true,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      source: inputMode,
    });
  };
  const clearLocalStats = () => {
    setStats(resetStats());
    setEchoes([]);
    setLastEvent(null);
    setCombo({ count: 0, tier: "idle" });
  };

  return (
    <main className="app-shell">
      <SettingsPanel
        settings={settings}
        onChange={(next) => {
          setSettings(next);
          setIsArmed(true);
        }}
        onPreset={applyPreset}
      />

      <section className="experience-panel">
        <div className="hero-panel">
          <div className="hero-copy">
            <p className="eyebrow">Keyboard reactive soundscape</p>
            <h2>Key Echoes</h2>
            <p className="hero-line">Every keystroke leaves an echo.</p>
            <p className="hero-instruction">Click the preview and start typing. Your keyboard becomes sound and light.</p>
          </div>
          <div className="hero-actions">
            <span className={`focus-pill ${hasWindowFocus && isArmed ? "ready" : ""}`}>
              <Keyboard size={15} />
              {inputMode === "tauri" ? "Desktop global input" : hasWindowFocus && isArmed ? "Focused and listening" : "Click preview to focus"}
            </span>
            <button
              className="mode-button"
              type="button"
              disabled={!isTauriRuntime()}
              onClick={() => setInputMode((current) => (current === "tauri" ? "browser" : "tauri"))}
              title={isTauriRuntime() ? "Toggle input adapter" : "Tauri input is available in the desktop app"}
            >
              {inputMode === "tauri" ? "Desktop" : "Browser"}
            </button>
            <button className="test-button" type="button" onClick={triggerTestEcho}>
              <Play size={14} />
              Test Echo
            </button>
            <button className="test-button secondary" type="button" onClick={triggerSavePulse}>
              <Save size={14} />
              Save Pulse
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label="Reset local statistics"
              title="Reset local statistics"
              onClick={clearLocalStats}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        <div
          className="visual-stage"
          onClick={() => {
            setIsArmed(true);
            setHasWindowFocus(true);
          }}
        >
          <EchoCanvas echoes={settings.showHud ? echoes : []} settings={settings} stats={stats} />
          {echoes.length === 0 && (
            <div className="stage-ghost">
              <span>Your echoes will appear here.</span>
              <small>Try A, Space, Enter, or Ctrl+S.</small>
            </div>
          )}
          {!isArmed && (
            <button
              className="arm-overlay"
              type="button"
              onClick={() => {
                setIsArmed(true);
                setHasWindowFocus(true);
              }}
            >
              <MousePointer2 size={22} />
              <span>Click here and start typing</span>
            </button>
          )}
        </div>

        <section className="preset-showcase" aria-label="Preset cards">
          {presetDefinitions.map((preset) => (
            <button
              key={preset.name}
              className={`preset-card ${activePresetName === preset.name ? "active" : ""}`}
              type="button"
              onClick={() => applyPreset(preset.name)}
            >
              {activePresetName === preset.name && <em>Active</em>}
              <span>{preset.note}</span>
              <strong>{preset.name}</strong>
              <small>{preset.description}</small>
              <b>Click to preview</b>
            </button>
          ))}
        </section>

        <div className="status-grid">
          <StatusCard label="Mode" value={`${labelFor(settings.soundTheme)} / ${labelFor(settings.visualTheme)}`} />
          <StatusCard label="Combo" value={`${combo.count} ${combo.count >= 3 ? "HIT" : ""}`} accent={combo.tier} />
          <StatusCard label="Last" value={lastEvent?.displayLabel ?? "Waiting"} />
          <StatusCard label="Shortcut accent" value={shortcutAccent} />
        </div>

        <div className="shortcut-feed" aria-label="Shortcut feedback examples">
          {shortcutHints.map((hint) => {
            const shortcutName = hint.split(": ")[1];
            return (
              <span key={hint} className={lastEvent?.shortcutName === shortcutName ? "active" : ""}>
                {hint}
              </span>
            );
          })}
        </div>

        <section className="constellation-summary" aria-label="Input sky summary">
          <div>
            <span>Brightest star</span>
            <strong>{readableStatCode(topCode)}</strong>
            <small>{topCodeCount ? `${topCodeCount} local reactions` : "Start typing to light it up"}</small>
          </div>
          <div>
            <span>Dominant motion</span>
            <strong>{topRole ?? "Waiting"}</strong>
            <small>{topRoleCount ? `${topRoleCount} reactions in this category` : "No local stats yet"}</small>
          </div>
          <div>
            <span>Latest accent</span>
            <strong>{shortcutAccent}</strong>
            <small>Shortcut bursts appear in the preview</small>
          </div>
        </section>

        <section className="privacy-panel">
          <div>
            <ShieldCheck size={18} />
            <strong>Key Echoes does not store what you type.</strong>
            {inputMode === "tauri" && <span className="desktop-note">Desktop mode listens outside the app window.</span>}
          </div>
          <dl>
            <div>
              <dt>Saves</dt>
              <dd>{settings.saveLocalStats ? "key category, key code, aggregate counts" : "settings only; local input stats are off"}</dd>
            </div>
            <div>
              <dt>Never saves</dt>
              <dd>typed text, words, sentences</dd>
            </div>
          </dl>
          <div className="privacy-state">
            <span className={settings.saveLocalStats ? "on" : "off"}>
              Stored now: {settings.saveLocalStats ? "local counts" : "settings only"}
            </span>
            <span className={settings.privacyMode ? "on" : ""}>
              Hidden now: {settings.privacyMode ? "letter labels" : "nothing"}
            </span>
          </div>
          <label className="privacy-toggle">
            <input
              type="checkbox"
              checked={settings.privacyMode}
              onChange={(event) => setSettings((current) => ({ ...current, privacyMode: event.target.checked }))}
            />
            <span>Privacy mode</span>
          </label>
          <label className="privacy-toggle">
            <input
              type="checkbox"
              checked={settings.saveLocalStats}
              onChange={(event) => setSettings((current) => ({ ...current, saveLocalStats: event.target.checked }))}
            />
            <span>Save local stats</span>
          </label>
          <button className="privacy-clear" type="button" onClick={clearLocalStats}>
            <Trash2 size={14} />
            Clear stats
          </button>
        </section>

        <div className="insight-strip">
          <span>{settings.saveLocalStats ? `Local reactions: ${stats.total.toLocaleString()}` : "Local stats: off"}</span>
          <span>Input: {inputMode === "tauri" ? "Desktop adapter" : "Browser focus"}</span>
          <span>Most active role: {topRole ?? "waiting"}</span>
          <span>{settings.privacyMode ? "Letters hidden" : "Labels visible"}</span>
          <span>{settings.muted ? "Muted" : "Audio armed"}</span>
        </div>
      </section>
    </main>
  );
}

function StatusCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <article className={`status-card ${accent ?? ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function labelFor(value: string) {
  return value
    .replace("neonPulse", "Neon")
    .replace("minimalHud", "HUD")
    .replace(/^\w/, (char) => char.toUpperCase());
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return tagName === "input" || tagName === "textarea" || tagName === "select" || target.isContentEditable;
}

function presetPreviewEvent(name: string, source: RawKeyEvent["source"]): RawKeyEvent {
  if (name === "Neon Gamer") {
    return {
      code: "KeyW",
      key: "w",
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      source,
    };
  }

  if (name === "Typing Music") {
    return {
      code: "KeyE",
      key: "e",
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      source,
    };
  }

  if (name === "Desk Dojo") {
    return {
      code: "Enter",
      key: "Enter",
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      source,
    };
  }

  return {
    code: "Space",
    key: " ",
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    metaKey: false,
    repeat: false,
    source,
  };
}
