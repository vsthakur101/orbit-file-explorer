import { Share2 } from "lucide-react";

export function MainPlaceholder() {
  return (
    <div className="flex-1 min-w-0 flex flex-col p-4 gap-3 overflow-hidden">
      <div>
        <div className="text-[15px] font-semibold">File Constellation</div>
        <div className="text-[11.5px] text-muted-foreground mt-0.5">
          Spatial view of your files &amp; folders
        </div>
      </div>
      <div className="flex-1 border border-divider rounded-xl bg-[#0B1019] flex flex-col items-center justify-center gap-3 text-center px-8">
        <Share2 size={28} className="text-text-tertiary" />
        <div className="text-[13px] text-text-secondary max-w-sm">
          The Constellation graph, file table, and Inspector content are built in Phases 2–3.
          This Phase-1 slice proves the real part: the sidebar&apos;s{" "}
          <span className="text-foreground font-medium">External Drives</span> list and the
          connection toast are live, driven by the actual <code className="font-mono">/Volumes</code>{" "}
          watcher.
        </div>
        <div className="text-[11.5px] text-disabled-foreground">
          Try it — plug in a USB drive or external SSD now.
        </div>
      </div>
    </div>
  );
}
