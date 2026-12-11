"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeToEvents } from "@/lib/events/client";
import type { FileKind } from "@/lib/fs/classify";

export interface ActivityEvent {
  eventType: "created" | "modified" | "deleted";
  path: string;
  name: string;
  occurredAt: string;
}

export interface RecentItem {
  path: string;
  name: string;
  kind: FileKind;
  isDir: boolean;
  bytes: number | null;
  modifiedAt: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Request failed");
  return res.json() as Promise<T>;
}

/** Live + historical activity for whichever folder is currently open:
 *  starts (or retargets) the server's single real fs watcher at `path`,
 *  loads its persisted backlog, then appends genuinely new events as they
 *  arrive over SSE. `recent` is separate, real `modified_at` data from
 *  already-scanned folders — not observed events, but not fabricated either. */
export function useTimeline(path: string) {
  const [log, setLog] = useState<ActivityEvent[]>([]);
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLog([]);
    setWatching(false);

    fetch("/api/activity/watch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    })
      .then((res) => {
        if (!cancelled && res.ok) setWatching(true);
      })
      .catch(() => {});

    fetchJson<{ events: ActivityEvent[] }>(`/api/activity/log?path=${encodeURIComponent(path)}`)
      .then((data) => {
        if (!cancelled) setLog(data.events);
      })
      .catch(() => {});

    const unsubscribe = subscribeToEvents((event) => {
      if (event.type !== "fs-activity" || event.watchedPath !== path) return;
      setLog((prev) => [
        { eventType: event.eventType, path: event.path, name: event.name, occurredAt: event.occurredAt },
        ...prev,
      ].slice(0, 100));
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [path]);

  const loadRecent = useCallback(() => {
    fetchJson<{ items: RecentItem[] }>("/api/activity/recent")
      .then((data) => setRecent(data.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  return { log, recent, watching, refreshRecent: loadRecent };
}
