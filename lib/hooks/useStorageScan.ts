"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeToEvents } from "@/lib/events/client";
import type { StorageSummary } from "@/lib/scanner/summary";

type Status = "idle" | "running" | "completed" | "failed";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Request failed");
  return body as T;
}

export function useStorageScan(rootPath: string) {
  const [status, setStatus] = useState<Status>("idle");
  const [filesScanned, setFilesScanned] = useState(0);
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [summary, setSummary] = useState<StorageSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    try {
      const data = await fetchJson<StorageSummary>(`/api/storage/summary?path=${encodeURIComponent(rootPath)}`);
      setSummary(data);
    } catch {
      // No completed scan yet — summary stays null until one finishes.
    }
  }, [rootPath]);

  useEffect(() => {
    let cancelled = false;
    // Reset to a clean slate whenever rootPath changes, before fetching
    // that path's own status — the standard fetch-on-param-change pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSummary(null);
    setStatus("idle");
    setError(null);

    fetchJson<{ scan: { status: Status; filesScanned: number } | null; running: boolean }>(
      `/api/scan?path=${encodeURIComponent(rootPath)}`,
    )
      .then((data) => {
        if (cancelled) return;
        if (data.running) {
          setStatus("running");
        } else if (data.scan?.status === "completed") {
          setStatus("completed");
          setFilesScanned(data.scan.filesScanned);
          loadSummary();
        } else if (data.scan?.status === "failed") {
          setStatus("failed");
        }
      })
      .catch(() => {});

    const unsubscribe = subscribeToEvents((event) => {
      if (!("rootPath" in event) || event.rootPath !== rootPath) return;

      if (event.type === "scan-started") {
        setStatus("running");
        setFilesScanned(0);
        setError(null);
      } else if (event.type === "scan-progress") {
        setStatus("running");
        setFilesScanned(event.filesScanned);
        setCurrentPath(event.currentPath);
      } else if (event.type === "scan-complete") {
        setStatus("completed");
        setFilesScanned(event.filesScanned);
        setCurrentPath(null);
        loadSummary();
      } else if (event.type === "scan-failed") {
        setStatus("failed");
        setError(event.error);
        setCurrentPath(null);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [rootPath, loadSummary]);

  const startScan = useCallback(async () => {
    setStatus("running");
    setFilesScanned(0);
    setError(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: rootPath }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Could not start scan");
      }
    } catch (err) {
      setStatus("failed");
      setError((err as Error).message);
    }
  }, [rootPath]);

  return { status, filesScanned, currentPath, summary, error, startScan };
}
