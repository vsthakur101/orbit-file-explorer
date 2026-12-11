export interface OrbitSettings {
  defaultView: "grid" | "list" | "table";
  reduceMotion: boolean;
}

const KEY = "orbit:settings";
const DEFAULTS: OrbitSettings = { defaultView: "grid", reduceMotion: false };

export function loadSettings(): OrbitSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(settings: OrbitSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(settings));
}
