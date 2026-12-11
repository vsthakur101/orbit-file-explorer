"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search, CornerDownLeft, Folder, Share2, Database, History, Home,
  FolderSearch, ScanLine, Tag, Layers, HelpCircle,
} from "lucide-react";
import { fileKindStyle } from "@/lib/fileIcons";
import { formatBytes } from "@/lib/format";
import type { Section } from "@/components/layout/Sidebar";
import type { FileKind } from "@/lib/fs/classify";

interface SearchResult {
  path: string;
  name: string;
  kind: FileKind;
  isDir: boolean;
  bytes: number | null;
  modifiedAt: string | null;
}

interface CollectionItem {
  path: string;
  name: string;
  kind: FileKind;
  isDir: boolean;
  bytes: number | null;
}

type Mode = "search" | "command" | "path" | "tags" | "collections" | "help";

function modeFor(query: string): { mode: Mode; rest: string } {
  const prefix = query[0];
  if (prefix === ">") return { mode: "command", rest: query.slice(1).trim() };
  if (prefix === "/") return { mode: "path", rest: query.slice(1).trim() };
  if (prefix === "@") return { mode: "tags", rest: query.slice(1).trim() };
  if (prefix === "#") return { mode: "collections", rest: query.slice(1).trim() };
  if (prefix === "?") return { mode: "help", rest: query.slice(1).trim() };
  return { mode: "search", rest: query };
}

export function CommandPalette({
  open,
  onClose,
  currentPath,
  onNavigate,
  onSelect,
  onSwitchSection,
  onGoHome,
  onRescan,
  onReveal,
}: {
  open: boolean;
  onClose: () => void;
  currentPath: string;
  onNavigate: (path: string) => void;
  onSelect: (path: string) => void;
  onSwitchSection: (section: Section) => void;
  onGoHome: () => void;
  onRescan: (path: string) => void;
  onReveal: (path: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [collectionItems, setCollectionItems] = useState<CollectionItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const { mode, rest } = useMemo(() => modeFor(query), [query]);

  // Accessible modal focus management (docs/DESIGN_SYSTEM.md §18): capture
  // what had focus before opening, move focus into the dialog, and restore
  // it on close rather than dropping focus back to <body>.
  useEffect(() => {
    if (open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
      setResults([]);
      setCollectionItems([]);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      previouslyFocused.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => window.removeEventListener("keydown", trap);
  }, [open]);

  useEffect(() => {
    if (mode !== "search" || !rest.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(rest)}`)
        .then((res) => res.json())
        .then((data: { results: SearchResult[] }) => setResults(data.results))
        .catch(() => setResults([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [mode, rest]);

  const commands = useMemo(
    () => [
      { label: "Go to Explorer", icon: Folder, run: () => onSwitchSection("explorer") },
      { label: "Go to Constellation", icon: Share2, run: () => onSwitchSection("constellation") },
      { label: "Go to Storage", icon: Database, run: () => onSwitchSection("storage") },
      { label: "Go to Timeline", icon: History, run: () => onSwitchSection("timeline") },
      { label: "Go to Workspaces", icon: Layers, run: () => onSwitchSection("workspaces") },
      { label: "Go Home", icon: Home, run: onGoHome },
      { label: "Scan & analyze current folder", icon: ScanLine, run: () => onRescan(currentPath) },
      { label: "Reveal current folder in Finder", icon: FolderSearch, run: () => onReveal(currentPath) },
    ],
    [onSwitchSection, onGoHome, onRescan, onReveal, currentPath],
  );
  const filteredCommands = commands.filter((c) => c.label.toLowerCase().includes(rest.toLowerCase()));

  useEffect(() => {
    if (mode !== "collections") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollectionItems([]);
      return;
    }
    fetch(`/api/collections?rule=${rest ? matchCollection(rest) : "recent"}`)
      .then((res) => res.json())
      .then((data: { items?: CollectionItem[] }) => setCollectionItems(data.items ?? []))
      .catch(() => setCollectionItems([]));
  }, [mode, rest]);

  if (!open) return null;

  const runAndClose = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] bg-black/50 backdrop-blur-sm animate-overlay-in"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-[560px] max-w-[90vw] rounded-2xl bg-surface-raised border border-border shadow-2xl overflow-hidden animate-palette-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-divider">
          <Search size={15} className="text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter") {
                if (mode === "command" && filteredCommands[0]) runAndClose(filteredCommands[0].run);
                else if (mode === "path" && rest) runAndClose(() => onNavigate(rest));
                else if (mode === "search" && results[0]) {
                  runAndClose(() =>
                    results[0].isDir ? onNavigate(results[0].path) : onSelect(results[0].path),
                  );
                }
              }
            }}
            placeholder="Search files, or try >, /, @, #, ?"
            className="flex-1 bg-transparent text-[13.5px] text-foreground placeholder:text-disabled-foreground outline-none"
          />
          <kbd className="text-[10px] text-disabled-foreground border border-border rounded px-1.5 py-0.5">esc</kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-1.5">
          {mode === "search" && (
            <>
              {!rest.trim() ? (
                <Hint text="Type to search every file and folder you've scanned." />
              ) : results.length === 0 ? (
                <Hint text="No matches." />
              ) : (
                results.map((r) => {
                  const { icon: Icon, color } = fileKindStyle[r.kind];
                  return (
                    <Row
                      key={r.path}
                      icon={Icon}
                      color={color}
                      label={r.name}
                      sub={r.path}
                      trailing={!r.isDir ? formatBytes(r.bytes) : undefined}
                      onClick={() => runAndClose(() => (r.isDir ? onNavigate(r.path) : onSelect(r.path)))}
                    />
                  );
                })
              )}
            </>
          )}

          {mode === "command" && (
            <>
              {filteredCommands.length === 0 ? (
                <Hint text="No matching command." />
              ) : (
                filteredCommands.map((c) => (
                  <Row key={c.label} icon={c.icon} color="var(--primary)" label={c.label} onClick={() => runAndClose(c.run)} />
                ))
              )}
            </>
          )}

          {mode === "path" && (
            <Row
              icon={Folder}
              color="var(--primary)"
              label={rest || "Type a path…"}
              sub="Navigate to this path"
              onClick={() => rest && runAndClose(() => onNavigate(rest))}
            />
          )}

          {mode === "tags" && <Hint icon={Tag} text="Tags aren't set up yet." />}

          {mode === "collections" && (
            <>
              {!rest.trim() && (
                <div className="px-2.5 py-1 text-[10.5px] text-disabled-foreground">
                  large-files · recent · dev-caches · duplicates
                </div>
              )}
              {collectionItems.length === 0 ? (
                <Hint icon={Layers} text="No matches yet — scan a folder first." />
              ) : (
                collectionItems.map((item) => {
                  const { icon: Icon, color } = fileKindStyle[item.kind];
                  return (
                    <Row
                      key={item.path}
                      icon={Icon}
                      color={color}
                      label={item.name}
                      sub={item.path}
                      trailing={!item.isDir ? formatBytes(item.bytes) : undefined}
                      onClick={() => runAndClose(() => (item.isDir ? onNavigate(item.path) : onSelect(item.path)))}
                    />
                  );
                })
              )}
            </>
          )}

          {mode === "help" && (
            <div className="px-2.5 py-2 flex flex-col gap-1.5 text-[11.5px] text-text-secondary">
              <HelpRow k=">" v="Execute a command" />
              <HelpRow k="/" v="Navigate to a path" />
              <HelpRow k="@" v="Search tags" />
              <HelpRow k="#" v="Search smart collections" />
              <HelpRow k="⌘K" v="Open this palette" />
              <HelpRow k="⌘1 – ⌘4" v="Switch section" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 px-4 py-2 border-t border-divider text-[10px] text-disabled-foreground">
          <CornerDownLeft size={11} />
          to select
        </div>
      </div>
    </div>
  );
}

function matchCollection(query: string): string {
  const q = query.toLowerCase();
  if ("large-files".includes(q) || q.includes("large")) return "large-files";
  if ("dev-caches".includes(q) || q.includes("cache") || q.includes("dev")) return "dev-caches";
  if ("duplicates".includes(q) || q.includes("dup")) return "duplicates";
  return "recent";
}

function Row({
  icon: Icon,
  color,
  label,
  sub,
  trailing,
  onClick,
}: {
  icon: React.ElementType;
  color: string;
  label: string;
  sub?: string;
  trailing?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-surface-hover text-left"
    >
      <Icon size={15} color={color} className="shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-[12.5px] text-foreground truncate">{label}</div>
        {sub && <div className="text-[10.5px] text-disabled-foreground truncate">{sub}</div>}
      </div>
      {trailing && <span className="text-[10.5px] text-muted-foreground shrink-0">{trailing}</span>}
    </button>
  );
}

function Hint({ text, icon: Icon = HelpCircle }: { text: string; icon?: React.ElementType }) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-6 text-[11.5px] text-disabled-foreground justify-center">
      <Icon size={13} />
      {text}
    </div>
  );
}

function HelpRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <kbd className="text-[10px] font-mono bg-surface border border-border rounded px-1.5 py-0.5 w-14 text-center shrink-0">
        {k}
      </kbd>
      {v}
    </div>
  );
}
