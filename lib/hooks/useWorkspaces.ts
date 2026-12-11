"use client";

import { useCallback, useEffect, useState } from "react";

export interface Workspace {
  id: number;
  name: string;
  path: string;
  section: string;
  created_at: string;
}

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setLoading(true);
    return fetch("/api/workspaces")
      .then((res) => res.json())
      .then((data: { workspaces: Workspace[] }) => {
        setWorkspaces(data.workspaces);
        setError(null);
      })
      .catch(() => setError("Couldn't load workspaces"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const save = useCallback(
    async (name: string, path: string, section: string) => {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, path, section }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Couldn't save workspace");
      }
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      await fetch(`/api/workspaces?id=${id}`, { method: "DELETE" });
      await refresh();
    },
    [refresh],
  );

  return { workspaces, loading, error, save, remove };
}
