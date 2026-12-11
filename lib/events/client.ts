"use client";

import type { OrbitEvent } from "@/lib/watcher/bus";

type Listener = (event: OrbitEvent) => void;

// A module-level singleton EventSource shared by every hook that needs
// server-pushed events (volumes, scan progress, …), so each browser tab
// opens exactly one SSE connection to /api/events no matter how many
// components subscribe.
let source: EventSource | null = null;
const listeners = new Set<Listener>();

function ensureSource() {
  if (source) return;
  source = new EventSource("/api/events");
  source.onmessage = (ev) => {
    try {
      const payload = JSON.parse(ev.data) as OrbitEvent;
      listeners.forEach((l) => l(payload));
    } catch {
      // heartbeat/comment lines carry no `data:` field and never reach onmessage
    }
  };
  source.onerror = () => {
    console.warn("[orbit] SSE connection interrupted, retrying…");
  };
}

export function subscribeToEvents(listener: Listener): () => void {
  ensureSource();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
