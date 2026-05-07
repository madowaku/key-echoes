import type { ClassifiedKeyEvent } from "../input/keyEventTypes";

export type KeyStats = {
  total: number;
  byRole: Record<string, number>;
  byCode: Record<string, number>;
};

const STATS_KEY = "key-echoes:stats";

export function loadStats(): KeyStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return emptyStats();
    return { ...emptyStats(), ...JSON.parse(raw) };
  } catch {
    return emptyStats();
  }
}

export function recordKeyStat(stats: KeyStats, event: ClassifiedKeyEvent): KeyStats {
  const next = {
    total: stats.total + 1,
    byRole: { ...stats.byRole },
    byCode: { ...stats.byCode },
  };

  next.byRole[event.role] = (next.byRole[event.role] ?? 0) + 1;
  next.byCode[event.code] = (next.byCode[event.code] ?? 0) + 1;
  localStorage.setItem(STATS_KEY, JSON.stringify(next));
  return next;
}

export function resetStats(): KeyStats {
  const stats = emptyStats();
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  return stats;
}

export function getTopCode(stats: KeyStats) {
  return Object.entries(stats.byCode).sort((a, b) => b[1] - a[1])[0];
}

export function getTopRole(stats: KeyStats) {
  return Object.entries(stats.byRole).sort((a, b) => b[1] - a[1])[0];
}

export function readableStatCode(code?: string) {
  if (!code) return "Waiting";
  if (code === "Space") return "Space";
  if (code === "Enter") return "Enter";
  if (code === "Backspace") return "Backspace";
  if (code.startsWith("Key")) return code.replace("Key", "");
  if (code.startsWith("Digit")) return code.replace("Digit", "");
  if (code.startsWith("Arrow")) return code.replace("Arrow", "");
  return code;
}

function emptyStats(): KeyStats {
  return { total: 0, byRole: {}, byCode: {} };
}
