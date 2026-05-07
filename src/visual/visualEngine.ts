import type { ClassifiedKeyEvent } from "../input/keyEventTypes";
import type { ComboState } from "../input/comboTracker";
import type { RenderState, VisualEcho } from "./visualTypes";

let nextEchoId = 1;

export function createEcho(
  event: ClassifiedKeyEvent,
  combo: ComboState,
  width: number,
  height: number,
): VisualEcho {
  const seed = hash(event.code) + combo.count * 13;
  const lane = (seed % 1000) / 1000;
  const x = event.role === "shortcut" ? width * 0.5 : width * (0.12 + lane * 0.76);
  const y = event.role === "space" ? height * 0.68 : height * (0.18 + ((seed >> 4) % 1000) / 1000 * 0.62);
  const angle = ((seed % 360) * Math.PI) / 180;
  const speed = 0.16 + Math.min(combo.count, 30) * 0.003;

  return {
    id: nextEchoId++,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    createdAt: performance.now(),
    life: event.role === "shortcut" ? 1250 : 760,
    role: event.role,
    label: event.displayLabel,
    shortcutName: event.shortcutName,
    accentText: shortcutAccentText(event.shortcutName),
    combo,
    hue: hueFor(event.role, seed),
  };
}

export function renderVisual(ctx: CanvasRenderingContext2D, state: RenderState, now: number) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  drawBackdrop(ctx, state.theme);

  if (state.theme === "minimalHud") {
    drawMinimalHud(ctx, state, now);
    return;
  }

  if (state.theme === "constellation") drawConstellationBase(ctx, state);

  for (const echo of state.echoes) {
    const age = now - echo.createdAt;
    const progress = Math.min(1, age / echo.life);
    if (state.theme === "ripple") drawRipple(ctx, echo, progress, state);
    if (state.theme === "neonPulse") drawNeonPulse(ctx, echo, progress, state);
    if (state.theme === "constellation") drawStarEcho(ctx, echo, progress, state);
    if (echo.role === "shortcut") drawShortcutBurst(ctx, echo, progress, state);
  }
}

export function pruneEchoes(echoes: VisualEcho[], now: number) {
  return echoes.filter((echo) => now - echo.createdAt < echo.life);
}

function drawBackdrop(ctx: CanvasRenderingContext2D, theme: RenderState["theme"]) {
  const { width, height } = ctx.canvas;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, theme === "ripple" ? "#081117" : "#070811");
  gradient.addColorStop(0.52, theme === "constellation" ? "#0b1021" : "#10141e");
  gradient.addColorStop(1, theme === "neonPulse" ? "#071a1f" : "#06080d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  if (theme === "neonPulse") {
    ctx.strokeStyle = "rgba(125, 247, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }
}

function drawRipple(ctx: CanvasRenderingContext2D, echo: VisualEcho, progress: number, state: RenderState) {
  const alpha = (1 - progress) * 0.62 * state.intensity;
  const radius = (24 + progress * 190) * (0.72 + state.intensity * 0.7);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = `hsla(${echo.hue}, 90%, 68%, ${alpha})`;
  ctx.lineWidth = 2 + state.intensity * 3;
  ctx.beginPath();
  ctx.arc(echo.x, echo.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `hsla(${echo.hue + 24}, 90%, 72%, ${alpha * 0.38})`;
  ctx.beginPath();
  ctx.arc(echo.x, echo.y, radius * 0.58, 0, Math.PI * 2);
  ctx.stroke();
  drawLabel(ctx, echo, alpha, state.showLabels);
  ctx.restore();
}

function drawNeonPulse(ctx: CanvasRenderingContext2D, echo: VisualEcho, progress: number, state: RenderState) {
  const alpha = (1 - progress) * state.intensity;
  const length = 90 + Math.min(echo.combo.count, 30) * 3;
  const x = echo.x + echo.vx * progress * 240;
  const y = echo.y + echo.vy * progress * 240;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const gradient = ctx.createLinearGradient(x - echo.vx * length, y - echo.vy * length, x, y);
  gradient.addColorStop(0, `hsla(${echo.hue}, 95%, 60%, 0)`);
  gradient.addColorStop(1, `hsla(${echo.hue}, 95%, 68%, ${alpha})`);
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 3 + state.intensity * 4;
  ctx.beginPath();
  ctx.moveTo(x - echo.vx * length, y - echo.vy * length);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = `hsla(${echo.hue + 12}, 100%, 72%, ${alpha})`;
  ctx.shadowBlur = 20;
  ctx.shadowColor = `hsl(${echo.hue}, 95%, 62%)`;
  ctx.beginPath();
  ctx.arc(x, y, 4 + state.intensity * 6, 0, Math.PI * 2);
  ctx.fill();
  drawLabel(ctx, { ...echo, x, y }, alpha, state.showLabels);
  ctx.restore();
}

function drawConstellationBase(ctx: CanvasRenderingContext2D, state: RenderState) {
  const entries = Object.entries(state.statsByCode).sort((a, b) => b[1] - a[1]).slice(0, 18);
  const { width, height } = ctx.canvas;
  ctx.save();
  drawConstellationDust(ctx, width, height);
  entries.forEach(([code, count], index) => {
    const seed = hash(code);
    const x = width * (0.1 + ((seed % 1000) / 1000) * 0.8);
    const y = height * (0.12 + (((seed >> 6) % 1000) / 1000) * 0.76);
    const radius = 1.8 + Math.min(9, Math.sqrt(count) * 1.15);
    const glow = 0.18 + Math.min(0.56, count / 100);
    ctx.shadowBlur = 10 + Math.min(20, count);
    ctx.shadowColor = "rgba(132, 216, 255, 0.55)";
    ctx.fillStyle = `rgba(218, 242, 255, ${glow})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    if (index < 6 && state.showLabels) {
      ctx.font = "750 11px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(221, 242, 255, ${Math.min(0.72, glow + 0.1)})`;
      ctx.fillText(readableCodeLabel(code), x, y - radius - 8);
    }

    if (index > 0) {
      const prevSeed = hash(entries[index - 1][0]);
      const prevX = width * (0.1 + ((prevSeed % 1000) / 1000) * 0.8);
      const prevY = height * (0.12 + (((prevSeed >> 6) % 1000) / 1000) * 0.76);
      const linkAlpha = 0.08 + Math.min(0.18, Math.min(count, entries[index - 1][1]) / 160);
      const gradient = ctx.createLinearGradient(prevX, prevY, x, y);
      gradient.addColorStop(0, `rgba(132, 216, 255, ${linkAlpha})`);
      gradient.addColorStop(1, `rgba(126, 240, 188, ${linkAlpha})`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  });
  if (entries.length === 0) {
    drawEmptyConstellationHint(ctx, width, height);
  }
  ctx.restore();
}

function drawStarEcho(ctx: CanvasRenderingContext2D, echo: VisualEcho, progress: number, state: RenderState) {
  const alpha = (1 - progress) * state.intensity;
  const radius = 3 + (1 - progress) * 8 + Math.min(echo.combo.count, 20) * 0.12;
  const x = echo.role === "shortcut" ? echo.x + echo.vx * progress * 260 : echo.x;
  const y = echo.role === "shortcut" ? echo.y + echo.vy * progress * 220 : echo.y;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = `hsla(${echo.hue}, 95%, 72%, ${alpha * 0.55})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - radius * 4, y);
  ctx.lineTo(x + radius * 4, y);
  ctx.moveTo(x, y - radius * 4);
  ctx.lineTo(x, y + radius * 4);
  ctx.stroke();
  ctx.fillStyle = `hsla(${echo.hue + 20}, 100%, 76%, ${alpha})`;
  ctx.shadowBlur = 24;
  ctx.shadowColor = `hsl(${echo.hue}, 90%, 70%)`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  if (echo.role === "shortcut") drawMeteorTrail(ctx, echo, x, y, alpha);
  drawLabel(ctx, { ...echo, x, y }, alpha, state.showLabels);
  ctx.restore();
}

function drawConstellationDust(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  for (let index = 0; index < 70; index += 1) {
    const seed = hash(`dust-${index}`);
    const x = width * (((seed % 1000) / 1000));
    const y = height * ((((seed >> 8) % 1000) / 1000));
    const alpha = 0.06 + ((seed >> 16) % 100) / 1800;
    ctx.fillStyle = `rgba(218, 242, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + (((seed >>> 20) % 4) * 0.25), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEmptyConstellationHint(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(218, 242, 255, 0.38)";
  ctx.font = "800 18px Inter, system-ui, sans-serif";
  ctx.fillText("Your input sky will gather here.", width / 2, height / 2 - 8);
  ctx.font = "650 12px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(218, 242, 255, 0.24)";
  ctx.fillText("Switch to Typing Music, then press a few keys.", width / 2, height / 2 + 18);
  ctx.restore();
}

function drawMeteorTrail(ctx: CanvasRenderingContext2D, echo: VisualEcho, x: number, y: number, alpha: number) {
  const trailLength = 180;
  const gradient = ctx.createLinearGradient(x - echo.vx * trailLength, y - echo.vy * trailLength, x, y);
  gradient.addColorStop(0, `hsla(${echo.hue + 42}, 100%, 70%, 0)`);
  gradient.addColorStop(1, `hsla(${echo.hue + 42}, 100%, 76%, ${alpha * 0.8})`);
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - echo.vx * trailLength, y - echo.vy * trailLength);
  ctx.lineTo(x, y);
  ctx.stroke();
}

function drawMinimalHud(ctx: CanvasRenderingContext2D, state: RenderState, now: number) {
  const latest = state.echoes[state.echoes.length - 1];
  const combo = latest?.combo.count ?? 0;
  ctx.save();
  ctx.fillStyle = "rgba(8, 12, 18, 0.84)";
  roundRect(ctx, 24, 24, 255, 126, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(116, 227, 255, 0.42)";
  ctx.stroke();
  ctx.fillStyle = "rgba(232, 247, 255, 0.94)";
  ctx.font = "700 16px Inter, system-ui, sans-serif";
  ctx.fillText("KEY ECHOES", 42, 58);
  ctx.font = "500 13px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(190, 211, 224, 0.9)";
  ctx.fillText(`Last: ${latest?.label ?? "Waiting"}`, 42, 84);
  ctx.fillText(`Combo: ${combo}`, 42, 108);
  ctx.fillText(latest?.shortcutName ? `Accent: ${latest.shortcutName}` : `Pulse: ${Math.round((Math.sin(now / 180) * 0.5 + 0.5) * 100)}%`, 42, 132);
  if (latest?.role === "shortcut") {
    const age = now - latest.createdAt;
    const progress = Math.min(1, age / latest.life);
    drawShortcutBurst(ctx, latest, progress, state);
  }
  ctx.restore();
}

function drawShortcutBurst(ctx: CanvasRenderingContext2D, echo: VisualEcho, progress: number, state: RenderState) {
  const alpha = Math.max(0, (1 - progress) * state.intensity);
  const pulse = Math.sin(progress * Math.PI);
  const radius = 42 + progress * 145;
  const rayCount = 10;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(echo.x, echo.y);

  ctx.strokeStyle = `hsla(${echo.hue}, 96%, 72%, ${alpha * 0.6})`;
  ctx.lineWidth = 1.5 + pulse * 2.5;
  for (let index = 0; index < rayCount; index += 1) {
    const angle = (Math.PI * 2 * index) / rayCount + progress * 0.6;
    const inner = radius * 0.28;
    const outer = radius * (0.75 + pulse * 0.22);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.strokeStyle = `hsla(${echo.hue + 32}, 100%, 76%, ${alpha * 0.72})`;
  ctx.lineWidth = 2 + state.intensity * 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * (0.45 + pulse * 0.18), 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = `hsla(${echo.hue}, 100%, 72%, ${alpha * 0.2})`;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();

  if (state.showLabels) {
    const text = echo.accentText ?? echo.shortcutName ?? echo.label;
    ctx.font = "800 18px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    const metrics = ctx.measureText(text);
    const plateWidth = Math.max(128, metrics.width + 34);
    const y = -72 - pulse * 14;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgba(7, 12, 18, ${0.66 * alpha})`;
    roundRect(ctx, -plateWidth / 2, y - 23, plateWidth, 40, 8);
    ctx.fill();
    ctx.strokeStyle = `hsla(${echo.hue + 24}, 92%, 70%, ${0.68 * alpha})`;
    ctx.stroke();
    ctx.fillStyle = `rgba(238, 250, 255, ${Math.min(1, alpha + 0.15)})`;
    ctx.fillText(text, 0, y + 3);
  }

  ctx.restore();
}

function drawLabel(ctx: CanvasRenderingContext2D, echo: VisualEcho, alpha: number, showLabels: boolean) {
  if (!showLabels) return;
  ctx.font = "700 12px Inter, system-ui, sans-serif";
  ctx.fillStyle = `rgba(235, 247, 255, ${Math.min(0.9, alpha)})`;
  ctx.textAlign = "center";
  ctx.fillText(echo.label, echo.x, echo.y - 18);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function hueFor(role: string, seed: number) {
  if (role === "shortcut") return 318;
  if (role === "enter") return 152;
  if (role === "space") return 194;
  if (role === "backspace") return 28;
  if (role === "modifier") return 266;
  return 186 + (seed % 74);
}

function shortcutAccentText(shortcutName?: string) {
  if (shortcutName === "Save Pulse") return "SAVE PULSE";
  if (shortcutName === "Copy Echo") return "COPY ECHO";
  if (shortcutName === "Paste Echo") return "PASTE ECHO";
  if (shortcutName === "Rewind Echo") return "REWIND ECHO";
  if (shortcutName === "Full Sweep") return "FULL SWEEP";
  if (shortcutName === "Shift Gate") return "SHIFT GATE";
  if (shortcutName === "System Break") return "SYSTEM BREAK";
  return undefined;
}

function readableCodeLabel(code: string) {
  if (code === "Space") return "Space";
  if (code === "Enter") return "Enter";
  if (code === "Backspace") return "Back";
  if (code.startsWith("Key")) return code.replace("Key", "");
  if (code.startsWith("Digit")) return code.replace("Digit", "");
  if (code.startsWith("Arrow")) return code.replace("Arrow", "");
  if (code.length > 8) return code.slice(0, 8);
  return code;
}

function hash(code: string) {
  let value = 2166136261;
  for (let index = 0; index < code.length; index += 1) {
    value ^= code.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}
