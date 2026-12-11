"use client";

import { useCallback, useEffect, useState } from "react";
import type { FsEntry } from "@/types/entry";

interface ExplorerState {
  path: string;
  entries: FsEntry[];
  loading: boolean;
  error: string | null;
}

async function fetchListing(path: string): Promise<{ path: string; entries: FsEntry[] }> {
  const res = await fetch(`/api/fs/list?path=${encodeURIComponent(path)}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Failed to list directory");
  return body;
}

export function useExplorer(initialPath: string) {
  const [state, setState] = useState<ExplorerState>({
    path: initialPath,
    entries: [],
    loading: true,
    error: null,
  });
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  const load = useCallback(async (path: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { path: resolvedPath, entries } = await fetchListing(path);
      setState({ path: resolvedPath, entries, loading: false, error: null });
      setSelectedPath(null);
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: (err as Error).message }));
    }
  }, []);

  useEffect(() => {
    load(initialPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateTo = useCallback((path: string) => load(path), [load]);

  const navigateUp = useCallback(() => {
    const parent = state.path.split("/").slice(0, -1).join("/") || "/";
    load(parent);
  }, [state.path, load]);

  const refresh = useCallback(() => load(state.path), [state.path, load]);

  const runOp = useCallback(
    async (body: Record<string, unknown>) => {
      const res = await fetch("/api/fs/op", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Operation failed");
      return result;
    },
    []
  );

  const openEntry = useCallback(
    (path: string) => runOp({ op: "open", path }),
    [runOp]
  );
  const revealEntry = useCallback(
    (path: string) => runOp({ op: "reveal", path }),
    [runOp]
  );
  const renameEntry = useCallback(
    async (path: string, newName: string) => {
      await runOp({ op: "rename", path, newName });
      await refresh();
    },
    [runOp, refresh]
  );
  const trashEntry = useCallback(
    async (path: string) => {
      await runOp({ op: "trash", path });
      if (selectedPath === path) setSelectedPath(null);
      await refresh();
    },
    [runOp, refresh, selectedPath]
  );

  return {
    path: state.path,
    entries: state.entries,
    loading: state.loading,
    error: state.error,
    selectedPath,
    setSelectedPath,
    navigateTo,
    navigateUp,
    refresh,
    openEntry,
    revealEntry,
    renameEntry,
    trashEntry,
  };
}
