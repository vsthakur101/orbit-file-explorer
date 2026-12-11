"use client";

import { useEffect, useRef, useState } from "react";
import type { Volume } from "@/types/volume";
import { subscribeToEvents } from "@/lib/events/client";

/**
 * Loads the current volume list once, then keeps it live over the shared
 * /api/events SSE stream — which is itself fed by the /Volumes chokidar
 * watcher. Also surfaces the most recently mounted volume for a few seconds
 * so the UI can show a "drive connected" toast.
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

    const unsubscribe = subscribeToEvents((payload) => {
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
    });

    return () => {
      cancelled = true;
      unsubscribe();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const dismissToast = () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setJustMounted(null);
  };

  return { volumes, justMounted, dismissToast };
}
