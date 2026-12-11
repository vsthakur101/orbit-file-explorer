"use client";

import { useEffect, useState } from "react";
import { loadSettings, saveSettings, type OrbitSettings } from "@/lib/settings";

const DEFAULTS: OrbitSettings = { defaultView: "grid", reduceMotion: false };

export function useSettings() {
  const [settings, setSettings] = useState<OrbitSettings>(DEFAULTS);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(loadSettings());
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("orbit-reduce-motion", settings.reduceMotion);
  }, [settings.reduceMotion]);

  const update = (patch: Partial<OrbitSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  return { settings, update };
}
