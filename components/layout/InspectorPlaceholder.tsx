import { Info } from "lucide-react";

export function InspectorPlaceholder() {
  return (
    <div className="w-[368px] shrink-0 bg-surface border-l border-border p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-[11.5px] font-semibold text-muted-foreground">
        <Info size={14} />
        Inspector
      </div>
      <div className="rounded-xl bg-background border border-border p-5 text-[12.5px] text-text-secondary leading-relaxed">
        Folder details, the Storage Breakdown chart, and Activity will appear here once a file or
        folder is selected — wired up in Phase 2.
      </div>
    </div>
  );
}
