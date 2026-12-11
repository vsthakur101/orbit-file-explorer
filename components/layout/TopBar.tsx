import { Search, Sparkles, Settings } from "lucide-react";

export function TopBar({
  onOpenSearch,
  onOpenSettings,
}: {
  onOpenSearch: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <div className="flex items-center h-[60px] shrink-0 bg-sidebar border-b border-border px-5 gap-5">
      <div className="flex items-center gap-2.5 shrink-0">
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="15" cy="15" r="7" fill="var(--primary)" />
          <ellipse
            cx="15"
            cy="15"
            rx="13.5"
            ry="5.4"
            stroke="var(--secondary)"
            strokeWidth="1.6"
            fill="none"
            transform="rotate(-24 15 15)"
          />
        </svg>
        <div>
          <div className="font-display font-bold text-[16px] tracking-wide leading-none">ORBIT</div>
          <div className="text-[10.5px] text-muted-foreground mt-0.5">File Explorer 2.0</div>
        </div>
      </div>

      <div className="flex-1" />

      <button
        onClick={onOpenSearch}
        className="flex items-center gap-2.5 bg-[var(--input)] border border-border rounded-full px-3.5 py-2 w-[300px] shrink-0 hover:bg-surface-hover transition-colors text-left"
      >
        <Search size={14} className="text-muted-foreground" />
        <span className="flex-1 text-[12.5px] text-disabled-foreground">Search files, folders, tags...</span>
        <span className="font-mono text-[10.5px] text-muted-foreground bg-surface-raised border border-border rounded px-1.5 py-0.5">
          ⌘K
        </span>
      </button>

      <button
        aria-label="AI assistant — not available in this build"
        aria-disabled="true"
        title="AI assistant — not available in this build"
        disabled
        className="w-8 h-8 rounded-[9px] bg-surface-raised border border-border flex items-center justify-center shrink-0 text-disabled-foreground cursor-not-allowed opacity-50"
      >
        <Sparkles size={15} />
      </button>
      <button
        aria-label="Settings"
        onClick={onOpenSettings}
        className="w-8 h-8 rounded-[9px] bg-surface-raised border border-border flex items-center justify-center shrink-0 text-text-tertiary hover:bg-surface-hover active:scale-[0.97] transition-[background-color,transform] duration-[var(--duration-fast)]"
      >
        <Settings size={15} />
      </button>
    </div>
  );
}
