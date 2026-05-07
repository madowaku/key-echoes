import { Bell, Eye, Keyboard, Moon, ShieldCheck, Volume2, VolumeX, Zap } from "lucide-react";
import type { ReactNode } from "react";
import type { Settings, SoundTheme, VisualTheme } from "./settingsTypes";
import { presetDefinitions } from "./presetDefinitions";

type SettingsPanelProps = {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onPreset: (name: string) => void;
};

const soundThemes: Array<{ id: SoundTheme; label: string }> = [
  { id: "mechanical", label: "Mechanical" },
  { id: "cyber", label: "Cyber" },
  { id: "pentatonic", label: "Pentatonic" },
  { id: "fighter", label: "Fighter" },
];

const visualThemes: Array<{ id: VisualTheme; label: string }> = [
  { id: "ripple", label: "Ripple" },
  { id: "neonPulse", label: "Neon Pulse" },
  { id: "constellation", label: "Constellation" },
  { id: "minimalHud", label: "Minimal HUD" },
];

export function SettingsPanel({ settings, onChange, onPreset }: SettingsPanelProps) {
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <aside className="settings-panel" aria-label="Key Echoes settings">
      <div className="brand-block">
        <div className="brand-mark">
          <Zap size={22} />
        </div>
        <div>
          <h1>Key Echoes</h1>
          <p>Every keystroke leaves an echo.</p>
        </div>
      </div>

      <div className="toggle-row">
        <div>
          <span className="setting-title">Enabled</span>
          <span className="setting-copy">React to local key events</span>
        </div>
        <button
          className={`switch ${settings.enabled ? "on" : ""}`}
          type="button"
          onClick={() => update("enabled", !settings.enabled)}
          aria-pressed={settings.enabled}
        >
          <span />
        </button>
      </div>

      <section className="setting-section">
        <div className="section-label">
          <Bell size={16} />
          <span>Sound</span>
        </div>
        <div className="segmented">
          {soundThemes.map((theme) => (
            <button
              key={theme.id}
              className={settings.soundTheme === theme.id ? "active" : ""}
              type="button"
              onClick={() => update("soundTheme", theme.id)}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </section>

      <section className="setting-section">
        <div className="section-label">
          <Eye size={16} />
          <span>Visual</span>
        </div>
        <div className="segmented two-column">
          {visualThemes.map((theme) => (
            <button
              key={theme.id}
              className={settings.visualTheme === theme.id ? "active" : ""}
              type="button"
              onClick={() => update("visualTheme", theme.id)}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </section>

      <section className="setting-section range-stack">
        <RangeControl
          icon={settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          label="Volume"
          value={settings.volume}
          disabled={settings.muted}
          onChange={(value) => update("volume", value)}
        />
        <RangeControl
          icon={<Zap size={16} />}
          label="Intensity"
          value={settings.visualIntensity}
          onChange={(value) => update("visualIntensity", value)}
        />
        <RangeControl
          icon={<Moon size={16} />}
          label="Particles"
          value={settings.particleAmount}
          onChange={(value) => update("particleAmount", value)}
        />
      </section>

      <section className="setting-section">
        <div className="section-label">
          <Keyboard size={16} />
          <span>Presets</span>
        </div>
        <div className="preset-grid">
          {presetDefinitions.map((preset) => (
            <button key={preset.name} type="button" onClick={() => onPreset(preset.name)} title={preset.description}>
              {preset.name}
            </button>
          ))}
        </div>
      </section>

      <section className="setting-section checklist">
        <CheckControl checked={settings.muted} label="Mute" onChange={(checked) => update("muted", checked)} />
        <CheckControl checked={settings.showHud} label="Show HUD" onChange={(checked) => update("showHud", checked)} />
        <CheckControl checked={settings.startInTray} label="Start in tray" onChange={(checked) => update("startInTray", checked)} />
        <CheckControl checked={settings.launchOnStartup} label="Launch on startup" onChange={(checked) => update("launchOnStartup", checked)} />
        <CheckControl checked={settings.privacyMode} label="Privacy mode" onChange={(checked) => update("privacyMode", checked)} />
        <CheckControl checked={settings.saveLocalStats} label="Save local stats" onChange={(checked) => update("saveLocalStats", checked)} />
      </section>

      <div className="privacy-note">
        <ShieldCheck size={17} />
        <span>
          Key Echoes does not store what you type.
          {settings.saveLocalStats ? " Local key categories and counts are saved." : " Local stats are currently off."}
        </span>
      </div>
    </aside>
  );
}

function RangeControl({
  icon,
  label,
  value,
  disabled,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className={`range-control ${disabled ? "disabled" : ""}`}>
      <span>
        {icon}
        {label}
      </span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <strong>{Math.round(value * 100)}%</strong>
    </label>
  );
}

function CheckControl({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
