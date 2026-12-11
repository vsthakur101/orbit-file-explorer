"use client";

import { useEffect, useRef, useState } from "react";
import { X, LayoutGrid, List, Table2, Sparkles, Trash2, Info } from "lucide-react";
import { useSettings } from "@/lib/hooks/useSettings";

const VIEW_OPTIONS: { value: "grid" | "list" | "table"; label: string; icon: typeof LayoutGrid }[] = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "list", label: "List", icon: List },
  { value: "table", label: "Table", icon: Table2 },
];

export function SettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, update } = useSettings();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [clearState, setClearState] = useState<"idle" | "confirm" | "clearing" | "done">("idle");
  const [clearedCount, setClearedCount] = useState(0);

  useEffect(() => {
    if (open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClearState("idle");
    } else {
      previouslyFocused.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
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
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const clearData = async () => {
    setClearState("clearing");
    try {
      const res = await fetch("/api/data/clear", { method: "POST" });
      const data = await res.json();
      setClearedCount(data.filesDeleted ?? 0);
      setClearState("done");
    } catch {
      setClearState("idle");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-black/50 backdrop-blur-sm animate-overlay-in"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="w-[440px] max-w-[90vw] max-h-[72vh] overflow-y-auto rounded-2xl bg-surface-raised border border-border shadow-2xl animate-palette-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-divider sticky top-0 bg-surface-raised">
          <span className="text-[13px] font-semibold text-foreground">Settings</span>
          <button
            aria-label="Close settings"
            onClick={onClose}
            className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-[var(--duration-fast)]"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-5">
          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2">Appearance</div>
            <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-surface border border-divider">
              <span className="text-[12.5px] text-foreground">Theme</span>
              <span className="text-[11.5px] text-disabled-foreground">Dark (only option for now)</span>
            </div>
          </section>

          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2">Default Explorer view</div>
            <div className="flex items-center gap-1 bg-surface border border-divider rounded-lg p-1">
              {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => update({ defaultView: value })}
                  aria-pressed={settings.defaultView === value}
                  className={`flex-1 flex items-center justify-center gap-1.5 text-[12px] py-1.5 rounded-md transition-colors duration-[var(--duration-fast)] ${
                    settings.defaultView === value
                      ? "bg-surface-hover text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-disabled-foreground mt-1.5 px-0.5">
              Applies the next time you open Explorer.
            </div>
          </section>

          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2">Motion</div>
            <label className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-surface border border-divider cursor-pointer">
              <span className="text-[12.5px] text-foreground">Reduce motion</span>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => update({ reduceMotion: e.target.checked })}
                className="accent-[var(--primary)]"
              />
            </label>
            <div className="text-[11px] text-disabled-foreground mt-1.5 px-0.5">
              Also respects your Mac&apos;s own Reduce Motion setting automatically.
            </div>
          </section>

          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2">Data</div>
            {clearState === "done" ? (
              <div className="text-[12px] text-success px-2.5 py-2 rounded-lg bg-success/10 border border-success/20">
                Cleared {clearedCount.toLocaleString()} scanned file record{clearedCount === 1 ? "" : "s"}.
                Your real files were never touched — only ORBIT&apos;s local index.
              </div>
            ) : clearState === "confirm" ? (
              <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-destructive/10 border border-destructive/25">
                <span className="flex-1 text-[11.5px] text-foreground">
                  Clear all scanned data? Search, Smart Collections, and Storage charts will be empty until
                  you rescan.
                </span>
                <button
                  onClick={clearData}
                  className="text-[11px] font-medium text-white bg-destructive hover:opacity-90 rounded-md px-2.5 py-1 shrink-0 transition-opacity duration-[var(--duration-fast)]"
                >
                  Clear
                </button>
                <button
                  onClick={() => setClearState("idle")}
                  className="text-[11px] text-muted-foreground hover:text-foreground shrink-0"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setClearState("confirm")}
                disabled={(clearState as string) === "clearing"}
                className="flex items-center gap-2 w-full text-left text-[12.5px] text-foreground px-2.5 py-2 rounded-lg bg-surface border border-divider hover:bg-surface-hover transition-colors duration-[var(--duration-fast)]"
              >
                <Trash2 size={13} className="text-muted-foreground" />
                {clearState === "clearing" ? "Clearing…" : "Clear all scanned data"}
              </button>
            )}
          </section>

          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
              <Sparkles size={11} />
              AI assistant
            </div>
            <div className="flex items-start gap-2 px-2.5 py-2 rounded-lg bg-surface border border-divider text-[11.5px] text-disabled-foreground">
              <Info size={13} className="shrink-0 mt-0.5" />
              Not available in this build — ORBIT doesn&apos;t connect to a language model. The sparkle icon
              in the top bar is disabled rather than pretending to work.
            </div>
          </section>

          <section>
            <div className="text-[11px] font-semibold text-muted-foreground mb-2">About</div>
            <div className="text-[11.5px] text-muted-foreground leading-relaxed">
              ORBIT File Explorer v0.1.0 · Next.js, TypeScript, Tailwind CSS v4, node:sqlite, chokidar
              <br />
              Running on <span className="font-mono">{typeof window !== "undefined" ? window.location.host : ""}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
