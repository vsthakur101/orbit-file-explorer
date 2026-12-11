"use client";

import { useEffect, useRef, useState } from "react";
import type { Volume } from "@/types/volume";

type OrbitEvent =
  | { type: "volume-mounted"; volume: Volume }
  | { type: "volume-unmounted"; mountPath: string };

/**
 * Loads the current volume list once, then keeps it live over the /api/events
 * SSE stream — which is itself fed by the /Volumes chokidar watcher. Also
 * surfaces the most recently mounted volume for a few seconds so the UI can
 * show a "drive connected" toast.
 */
export function useVolumes() {
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [justMounted, setJustMounted] = useState<Volume | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/volumes")
      .then((res) => res.json())
      .then((data: { volumes: Volume[] }) => {
        if (!cancelled) setVolumes(data.volumes);
      })
      .catch((err) => console.error("[orbit] failed to load volumes", err));

    const source = new EventSource("/api/events");

    source.onmessage = (ev) => {
      const payload = JSON.parse(ev.data) as OrbitEvent;

      if (payload.type === "volume-mounted") {
        setVolumes((prev) => {
          const withoutExisting = prev.filter((v) => v.mountPath !== payload.volume.mountPath);
          return [...withoutExisting, payload.volume];
        });
        setJustMounted(payload.volume);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setJustMounted(null), 6000);
      }

      if (payload.type === "volume-unmounted") {
        setVolumes((prev) => prev.filter((v) => v.mountPath !== payload.mountPath));
      }
    };

    source.onerror = () => {
      // EventSource retries automatically; nothing to do here beyond logging.
      console.warn("[orbit] SSE connection interrupted, retrying…");
    };

    return () => {
      cancelled = true;
      source.close();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const dismissToast = () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setJustMounted(null);
  };

  return { volumes, justMounted, dismissToast };
}
