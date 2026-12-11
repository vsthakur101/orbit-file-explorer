"use client";

import { useState } from "react";
import { LayoutGrid, List, Table2, FolderOpen } from "lucide-react";
import type { FsEntry } from "@/types/entry";
import { fileKindStyle } from "@/lib/fileIcons";
import { formatBytes, formatDate } from "@/lib/format";

type ViewMode = "grid" | "list" | "table";

const viewButtons: { mode: ViewMode; icon: typeof LayoutGrid; label: string }[] = [
  { mode: "grid", icon: LayoutGrid, label: "Grid" },
  { mode: "list", icon: List, label: "List" },
  { mode: "table", icon: Table2, label: "Table" },
];

export function ExplorerView({
  entries,
  loading,
  error,
  selectedPath,
  onSelect,
  onActivate,
}: {
  entries: FsEntry[];
  loading: boolean;
  error: string | null;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  onActivate: (entry: FsEntry) => void;
}) {
  const [view, setView] = useState<ViewMode>("grid");

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-divider">
        <span className="text-[11.5px] text-muted-foreground">
          {loading ? "Loading…" : `${entries.length} item${entries.length === 1 ? "" : "s"}`}
        </span>
        <div className="flex items-center gap-0.5 bg-surface border border-divider rounded-lg p-0.5">
          {viewButtons.map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              aria-label={label}
              onClick={() => setView(mode)}
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                view === mode
                  ? "bg-surface-hover text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {error ? (
          <div className="text-[12.5px] text-destructive px-1">{error}</div>
        ) : !loading && entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-text-tertiary">
            <FolderOpen size={26} />
            <span className="text-[12.5px]">This folder is empty</span>
          </div>
        ) : view === "grid" ? (
          <GridView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} />
        ) : view === "list" ? (
          <ListView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} />
        ) : (
          <TableView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} />
        )}
      </div>
    </div>
  );
}

interface ViewProps {
  entries: FsEntry[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
  onActivate: (entry: FsEntry) => void;
}

function GridView({ entries, selectedPath, onSelect, onActivate }: ViewProps) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))" }}>
      {entries.map((entry) => {
        const { icon: Icon, color } = fileKindStyle[entry.kind];
        const selected = entry.path === selectedPath;
        return (
          <button
            key={entry.path}
            onClick={() => onSelect(entry.path)}
            onDoubleClick={() => onActivate(entry)}
            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl text-center transition-colors ${
              selected ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(139,154,255,0.5)]" : "hover:bg-surface-hover"
            }`}
          >
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, transparent)` }}
            >
              <Icon size={20} color={color} />
            </div>
            <span className="text-[11.5px] text-foreground truncate w-full leading-tight">{entry.name}</span>
          </button>
        );
      })}
    </div>
  );
}

function ListView({ entries, selectedPath, onSelect, onActivate }: ViewProps) {
  return (
    <div className="flex flex-col gap-0.5">
      {entries.map((entry) => {
        const { icon: Icon, color } = fileKindStyle[entry.kind];
        const selected = entry.path === selectedPath;
        return (
          <button
            key={entry.path}
            onClick={() => onSelect(entry.path)}
            onDoubleClick={() => onActivate(entry)}
            className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
              selected ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(139,154,255,0.5)]" : "hover:bg-surface-hover"
            }`}
          >
            <Icon size={16} color={color} className="shrink-0" />
            <span className="flex-1 text-[12.5px] text-foreground truncate">{entry.name}</span>
            <span className="text-[11px] text-muted-foreground shrink-0 w-20 text-right">
              {entry.isDir ? "" : formatBytes(entry.size)}
            </span>
            <span className="text-[11px] text-disabled-foreground shrink-0 w-32 text-right">
              {formatDate(entry.modifiedAt)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TableView({ entries, selectedPath, onSelect, onActivate }: ViewProps) {
  return (
    <table className="w-full text-[12.5px] border-collapse">
      <thead>
        <tr className="text-[10.5px] text-disabled-foreground uppercase tracking-wide">
          <th className="text-left font-medium pb-2 pl-2">Name</th>
          <th className="text-right font-medium pb-2 w-24">Size</th>
          <th className="text-right font-medium pb-2 w-36">Modified</th>
          <th className="text-right font-medium pb-2 pr-2 w-24">Kind</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const { icon: Icon, color } = fileKindStyle[entry.kind];
          const selected = entry.path === selectedPath;
          return (
            <tr
              key={entry.path}
              onClick={() => onSelect(entry.path)}
              onDoubleClick={() => onActivate(entry)}
              className={`cursor-default transition-colors ${
                selected ? "bg-primary/15" : "hover:bg-surface-hover"
              }`}
            >
              <td className="py-1.5 pl-2 rounded-l-lg">
                <span className="flex items-center gap-2.5 truncate">
                  <Icon size={14} color={color} className="shrink-0" />
                  <span className="truncate text-foreground">{entry.name}</span>
                </span>
              </td>
              <td className="text-right text-muted-foreground">
                {entry.isDir ? "—" : formatBytes(entry.size)}
              </td>
              <td className="text-right text-disabled-foreground">{formatDate(entry.modifiedAt)}</td>
              <td className="text-right text-disabled-foreground pr-2 rounded-r-lg capitalize">{entry.kind}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
