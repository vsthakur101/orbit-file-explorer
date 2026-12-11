"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { LayoutGrid, List, Table2, FolderOpen } from "lucide-react";
import type { FsEntry } from "@/types/entry";
import { fileKindStyle } from "@/lib/fileIcons";
import { formatBytes, formatDate } from "@/lib/format";
import { loadSettings } from "@/lib/settings";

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
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadSettings().defaultView;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== "grid") setView(saved);
    // Only on mount — this seeds the initial view from Settings without
    // fighting the user's own clicks on the Grid/List/Table toggle after.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              aria-pressed={view === mode}
              onClick={() => setView(mode)}
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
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

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {error ? (
          <div className="text-[12.5px] text-destructive px-1">{error}</div>
        ) : !loading && entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-text-tertiary">
            <FolderOpen size={26} />
            <span className="text-[12.5px]">This folder is empty</span>
          </div>
        ) : view === "grid" ? (
          <GridView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} scrollRef={scrollRef} />
        ) : view === "list" ? (
          <ListView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} scrollRef={scrollRef} />
        ) : (
          <TableView entries={entries} selectedPath={selectedPath} onSelect={onSelect} onActivate={onActivate} scrollRef={scrollRef} />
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
  scrollRef: RefObject<HTMLDivElement | null>;
}

// Large folders (node_modules, a messy Downloads, a photo dump) can hold
// thousands of entries — these views only mount DOM nodes for what's on
// screen (plus overscan) rather than the whole directory at once.

const GRID_ITEM_MIN = 104;
const GRID_GAP = 8;
const GRID_ROW_HEIGHT = 92;
const LIST_ROW_HEIGHT = 34;
const TABLE_ROW_HEIGHT = 34;

function useColumnCount(scrollRef: RefObject<HTMLDivElement | null>, itemMin: number, gap: number) {
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      const available = el.clientWidth - 32; // minus the scroll container's p-4
      setColumns(Math.max(1, Math.floor((available + gap) / (itemMin + gap))));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollRef, itemMin, gap]);
  return columns;
}

function rowLabel(entry: FsEntry) {
  return `${entry.name}, ${entry.isDir ? "folder" : formatBytes(entry.size)}, modified ${formatDate(entry.modifiedAt)}`;
}

function GridView({ entries, selectedPath, onSelect, onActivate, scrollRef }: ViewProps) {
  const columns = useColumnCount(scrollRef, GRID_ITEM_MIN, GRID_GAP);
  const rowCount = Math.ceil(entries.length / columns);
  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => GRID_ROW_HEIGHT + GRID_GAP,
    overscan: 4,
  });

  return (
    <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
      {rowVirtualizer.getVirtualItems().map((virtualRow) => {
        const start = virtualRow.index * columns;
        const rowEntries = entries.slice(start, start + columns);
        return (
          <div
            key={virtualRow.key}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start}px)`,
              display: "grid",
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gap: GRID_GAP,
            }}
          >
            {rowEntries.map((entry) => {
              const { icon: Icon, color } = fileKindStyle[entry.kind];
              const selected = entry.path === selectedPath;
              return (
                <button
                  key={entry.path}
                  aria-label={rowLabel(entry)}
                  onClick={() => onSelect(entry.path)}
                  onDoubleClick={() => onActivate(entry)}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl text-center transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
                    selected ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(139,154,255,0.5)]" : "hover:bg-surface-hover"
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, transparent)` }}
                  >
                    <Icon size={20} color={color} />
                  </div>
                  <span aria-hidden="true" className="text-[11.5px] text-foreground truncate w-full leading-tight">
                    {entry.name}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function ListView({ entries, selectedPath, onSelect, onActivate, scrollRef }: ViewProps) {
  const rowVirtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => LIST_ROW_HEIGHT,
    overscan: 8,
  });

  return (
    <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
      {rowVirtualizer.getVirtualItems().map((virtualRow) => {
        const entry = entries[virtualRow.index];
        const { icon: Icon, color } = fileKindStyle[entry.kind];
        const selected = entry.path === selectedPath;
        return (
          <button
            key={entry.path}
            aria-label={rowLabel(entry)}
            onClick={() => onSelect(entry.path)}
            onDoubleClick={() => onActivate(entry)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: LIST_ROW_HEIGHT,
              transform: `translateY(${virtualRow.start}px)`,
            }}
            className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
              selected ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(139,154,255,0.5)]" : "hover:bg-surface-hover"
            }`}
          >
            <Icon size={16} color={color} className="shrink-0" />
            <span aria-hidden="true" className="flex-1 text-[12.5px] text-foreground truncate">
              {entry.name}
            </span>
            <span aria-hidden="true" className="text-[11px] text-muted-foreground shrink-0 w-20 text-right">
              {entry.isDir ? "" : formatBytes(entry.size)}
            </span>
            <span aria-hidden="true" className="text-[11px] text-disabled-foreground shrink-0 w-32 text-right">
              {formatDate(entry.modifiedAt)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TableView({ entries, selectedPath, onSelect, onActivate, scrollRef }: ViewProps) {
  const rowVirtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => TABLE_ROW_HEIGHT,
    overscan: 8,
  });

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[480px] text-[12.5px]">
        <div className="flex text-[10.5px] text-disabled-foreground uppercase tracking-wide pb-2 sticky top-0 bg-background z-10">
          <span className="flex-1 min-w-[120px] text-left font-medium pl-2">Name</span>
          <span className="text-right font-medium w-24 shrink-0">Size</span>
          <span className="text-right font-medium w-36 shrink-0">Modified</span>
          <span className="text-right font-medium pr-2 w-24 shrink-0">Kind</span>
        </div>
        <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const entry = entries[virtualRow.index];
            const { icon: Icon, color } = fileKindStyle[entry.kind];
            const selected = entry.path === selectedPath;
            return (
              <button
                key={entry.path}
                aria-label={rowLabel(entry)}
                onClick={() => onSelect(entry.path)}
                onDoubleClick={() => onActivate(entry)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: TABLE_ROW_HEIGHT,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className={`flex items-center text-left cursor-default rounded-lg transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
                  selected ? "bg-primary/15" : "hover:bg-surface-hover"
                }`}
              >
                <span aria-hidden="true" className="flex-1 min-w-[120px] py-1.5 pl-2 flex items-center gap-2.5">
                  <Icon size={14} color={color} className="shrink-0" />
                  <span className="truncate min-w-0 text-foreground">{entry.name}</span>
                </span>
                <span aria-hidden="true" className="text-right text-muted-foreground w-24 shrink-0">
                  {entry.isDir ? "—" : formatBytes(entry.size)}
                </span>
                <span aria-hidden="true" className="text-right text-disabled-foreground w-36 shrink-0">
                  {formatDate(entry.modifiedAt)}
                </span>
                <span aria-hidden="true" className="text-right text-disabled-foreground pr-2 w-24 shrink-0 capitalize">
                  {entry.kind}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
