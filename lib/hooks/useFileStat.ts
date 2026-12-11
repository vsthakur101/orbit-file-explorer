"use client";

import { useEffect, useState } from "react";
import type { FsStat } from "@/types/entry";

export function useFileStat(path: string | null) {
  const [stat, setStat] = useState<FsStat | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    // Standard fetch-on-param-change pattern: the loading flag must flip the
    // instant `path` changes, before the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch(`/api/fs/stat?path=${encodeURIComponent(path)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setStat(data.error ? null : data);
      })
      .catch(() => {
        if (!cancelled) setStat(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  return { stat, loading };
}
