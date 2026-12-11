import { ChevronLeft, ChevronRight, ArrowUp } from "lucide-react";
import { Breadcrumb } from "@/components/explorer/Breadcrumb";

export function Toolbar({
  path,
  onNavigate,
  onNavigateUp,
}: {
  path: string;
  onNavigate: (path: string) => void;
  onNavigateUp: () => void;
}) {
  const canGoUp = path !== "/";

  return (
    <div className="flex items-center h-12 shrink-0 bg-surface border-b border-divider px-5 gap-1.5">
      <button
        aria-label="Back"
        className="w-[26px] h-[26px] rounded-md flex items-center justify-center text-disabled-foreground"
        disabled
      >
        <ChevronLeft size={14} />
      </button>
      <button
        aria-label="Forward"
        className="w-[26px] h-[26px] rounded-md flex items-center justify-center text-disabled-foreground"
        disabled
      >
        <ChevronRight size={14} />
      </button>
      <button
        aria-label="Parent directory"
        onClick={onNavigateUp}
        disabled={!canGoUp}
        className={`w-[26px] h-[26px] rounded-md flex items-center justify-center mr-1.5 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
          canGoUp ? "text-text-secondary hover:bg-surface-hover" : "text-disabled-foreground"
        }`}
      >
        <ArrowUp size={14} />
      </button>
      <Breadcrumb path={path} onNavigate={onNavigate} />
    </div>
  );
}
