import { ChevronLeft, ChevronRight, ArrowUp, HardDrive } from "lucide-react";

export function Toolbar() {
  return (
    <div className="flex items-center h-12 shrink-0 bg-surface border-b border-divider px-5 gap-1.5">
      <button className="w-[26px] h-[26px] rounded-md flex items-center justify-center text-text-secondary" disabled>
        <ChevronLeft size={14} />
      </button>
      <button className="w-[26px] h-[26px] rounded-md flex items-center justify-center text-disabled-foreground" disabled>
        <ChevronRight size={14} />
      </button>
      <button className="w-[26px] h-[26px] rounded-md flex items-center justify-center text-text-secondary mr-1.5" disabled>
        <ArrowUp size={14} />
      </button>
      <div className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
        <HardDrive size={13} />
        <span className="text-foreground font-semibold bg-surface-hover rounded-md px-2.5 py-1">
          Macintosh HD
        </span>
      </div>
      <div className="flex-1" />
      <span className="text-[11px] text-disabled-foreground">
        Directory browsing lands in Phase 2
      </span>
    </div>
  );
}
