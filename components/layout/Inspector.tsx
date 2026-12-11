"use client";

import { Info, ExternalLink, FolderSearch, Pencil, Trash2, Scan } from "lucide-react";
import { useFileStat } from "@/lib/hooks/useFileStat";
import { fileKindStyle } from "@/lib/fileIcons";
import { formatBytes, formatDate } from "@/lib/format";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-divider/60 last:border-0">
      <span className="text-[11.5px] text-muted-foreground shrink-0">{label}</span>
      <span className="text-[12px] text-foreground truncate text-right">{value}</span>
    </div>
  );
}

export function Inspector({
  selectedPath,
  onOpen,
  onReveal,
  onRename,
  onTrash,
  onScan,
}: {
  selectedPath: string | null;
  onOpen: (path: string) => void;
  onReveal: (path: string) => void;
  onRename: (path: string, newName: string) => void;
  onTrash: (path: string) => void;
  onScan: (path: string) => void;
}) {
  const { stat, loading } = useFileStat(selectedPath);

  return (
    <div className="w-[368px] shrink-0 bg-surface border-l border-border p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center gap-2 text-[11.5px] font-semibold text-muted-foreground">
        <Info size={14} />
        Inspector
      </div>

      {!selectedPath ? (
        <div className="rounded-xl bg-background border border-border p-5 text-[12.5px] text-text-secondary leading-relaxed">
          Select a file or folder to see its details.
        </div>
      ) : loading || !stat ? (
        <div className="rounded-xl bg-background border border-border p-5 text-[12.5px] text-disabled-foreground">
          Loading…
        </div>
      ) : (
        <>
          <div className="rounded-xl bg-background border border-border p-4 flex flex-col items-center gap-2.5 text-center">
            {(() => {
              const { icon: Icon, color } = fileKindStyle[stat.kind];
              return (
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, transparent)` }}
                >
                  <Icon size={26} color={color} />
                </div>
              );
            })()}
            <div className="text-[13.5px] font-semibold text-foreground break-all">{stat.name}</div>
            <div className="text-[11px] text-disabled-foreground break-all">{stat.path}</div>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={() => onOpen(stat.path)}
              className="flex-1 flex items-center justify-center gap-1.5 text-[11.5px] font-medium bg-primary/15 text-primary rounded-lg py-1.5 hover:bg-primary/25 transition-colors"
            >
              <ExternalLink size={13} />
              Open
            </button>
            <button
              onClick={() => onReveal(stat.path)}
              aria-label="Reveal in Finder"
              className="w-8 h-8 rounded-lg bg-surface-raised border border-border flex items-center justify-center text-text-secondary hover:bg-surface-hover transition-colors"
            >
              <FolderSearch size={14} />
            </button>
            <button
              onClick={() => {
                const next = window.prompt("Rename to:", stat.name);
                if (next && next !== stat.name) onRename(stat.path, next);
              }}
              aria-label="Rename"
              className="w-8 h-8 rounded-lg bg-surface-raised border border-border flex items-center justify-center text-text-secondary hover:bg-surface-hover transition-colors"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Move "${stat.name}" to Trash?`)) onTrash(stat.path);
              }}
              aria-label="Move to Trash"
              className="w-8 h-8 rounded-lg bg-surface-raised border border-border flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="rounded-xl bg-background border border-border p-3.5">
            <Row label="Kind" value={stat.isDir ? "Folder" : stat.kind} />
            <Row label={stat.isDir ? "Items" : "Size"} value={stat.isDir ? `${stat.itemCount ?? "—"} items` : formatBytes(stat.size)} />
            <Row label="Created" value={formatDate(stat.createdAt)} />
            <Row label="Modified" value={formatDate(stat.modifiedAt)} />
            <Row label="Location" value={stat.parentPath} />
            <Row label="Permissions" value={stat.permissions} />
            <Row label="Owner" value={stat.owner ?? "—"} />
          </div>

          {stat.isDir ? (
            <button
              onClick={() => onScan(stat.path)}
              className="flex items-center justify-center gap-1.5 text-[11.5px] font-medium bg-surface-raised border border-border text-text-secondary rounded-lg py-2 hover:bg-surface-hover hover:text-foreground transition-colors"
            >
              <Scan size={13} />
              Scan &amp; Analyze Folder
            </button>
          ) : (
            <div className="rounded-xl bg-background border border-dashed border-border p-3.5 text-[11.5px] text-disabled-foreground">
              Activity history arrives in a later pass.
            </div>
          )}
        </>
      )}
    </div>
  );
}
