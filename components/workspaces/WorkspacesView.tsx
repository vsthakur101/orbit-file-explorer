"use client";

import { useState } from "react";
import { Layers, Plus, Trash2, Folder, Share2, Database, History } from "lucide-react";
import { useWorkspaces } from "@/lib/hooks/useWorkspaces";
import { formatDate } from "@/lib/format";
import type { Section } from "@/components/layout/Sidebar";

const sectionStyle: Record<string, { icon: typeof Folder; label: string }> = {
  explorer: { icon: Folder, label: "Explorer" },
  constellation: { icon: Share2, label: "Constellation" },
  storage: { icon: Database, label: "Storage" },
  timeline: { icon: History, label: "Timeline" },
};

export function WorkspacesView({
  currentPath,
  currentSection,
  onOpen,
}: {
  currentPath: string;
  currentSection: Section;
  onOpen: (path: string, section: Section) => void;
}) {
  const { workspaces, loading, error, save, remove } = useWorkspaces();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const currentFolder = currentPath.split("/").pop() || currentPath;

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    setSaveError(null);
    try {
      await save(trimmed, currentPath, currentSection);
      setName("");
      setNaming(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Couldn't save workspace");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto p-4 flex flex-col gap-4">
      <div className="rounded-xl bg-surface border border-border p-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            <Layers size={12} />
            Saved workspaces
          </div>
          {!naming && (
            <button
              onClick={() => setNaming(true)}
              className="flex items-center gap-1 text-[11px] text-primary hover:text-primary-hover transition-colors duration-[var(--duration-fast)]"
            >
              <Plus size={12} />
              Save current location
            </button>
          )}
        </div>

        {naming && (
          <div className="flex items-center gap-2 bg-surface-raised border border-border rounded-lg px-2.5 py-2 mb-2.5">
            <span className="text-[11.5px] text-disabled-foreground shrink-0">Name for &quot;{currentFolder}&quot;:</span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") {
                  setNaming(false);
                  setName("");
                  setSaveError(null);
                }
              }}
              placeholder="e.g. Client project"
              className="flex-1 min-w-0 bg-transparent text-[12px] text-foreground placeholder:text-disabled-foreground outline-none"
            />
            <button
              onClick={handleSave}
              disabled={!name.trim() || saving}
              className="text-[11px] font-medium text-primary-foreground bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:hover:bg-primary rounded-md px-2.5 py-1 transition-colors duration-[var(--duration-fast)]"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        )}
        {saveError && <div className="text-[11px] text-destructive mb-2">{saveError}</div>}

        {loading ? (
          <div className="text-[11.5px] text-disabled-foreground py-6 text-center">Loading…</div>
        ) : error ? (
          <div className="text-[11.5px] text-destructive py-6 text-center">{error}</div>
        ) : workspaces.length === 0 ? (
          <div className="text-[11.5px] text-disabled-foreground py-6 text-center">
            No saved workspaces yet — browse to a folder and view you use often, then &quot;Save current
            location&quot; to jump back to it instantly.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {workspaces.map((w) => {
              const { icon: Icon, label } = sectionStyle[w.section] ?? sectionStyle.explorer;
              return (
                <div
                  key={w.id}
                  className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-md hover:bg-surface-hover group"
                >
                  <button
                    onClick={() => onOpen(w.path, w.section as Section)}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                  >
                    <Icon size={13} className="text-primary shrink-0" />
                    <span className="text-[12px] text-foreground font-medium truncate">{w.name}</span>
                    <span className="text-[10.5px] text-disabled-foreground truncate">{w.path}</span>
                  </button>
                  <span className="text-[10px] text-disabled-foreground shrink-0">{label}</span>
                  <span className="text-[10px] text-disabled-foreground shrink-0 w-20 text-right">
                    {formatDate(w.created_at)}
                  </span>
                  <button
                    aria-label={`Delete workspace "${w.name}"`}
                    onClick={() => remove(w.id)}
                    className="shrink-0 p-1 rounded text-disabled-foreground opacity-0 group-hover:opacity-100 hover:text-destructive transition-[opacity,color] duration-[var(--duration-fast)]"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="text-[11px] text-disabled-foreground px-1">
        A workspace remembers a folder and which view you had it open in. Saved combinations of filters, graph
        layout, and panel sizes from the design spec aren&apos;t built yet — this covers the common case of
        jumping back to a place you work often.
      </div>
    </div>
  );
}
