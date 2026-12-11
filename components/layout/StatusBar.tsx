import type { Volume } from "@/types/volume";
import { formatBytes } from "@/lib/format";

export function StatusBar({ volumes }: { volumes: Volume[] }) {
  const boot = volumes.find((v) => v.kind === "internal");
  const externalCount = volumes.filter((v) => v.kind !== "internal").length;

  return (
    <div className="flex items-center h-8 shrink-0 bg-sidebar border-t border-divider px-[18px] text-[11px] text-muted-foreground justify-between">
      <div className="flex items-center gap-2">
        <span className="relative w-[7px] h-[7px] rounded-full bg-success">
          <span className="absolute inset-0 rounded-full bg-success animate-ping" />
        </span>
        Drive watcher live — {externalCount} external volume{externalCount === 1 ? "" : "s"} connected
      </div>
      <div className="flex items-center gap-2.5">
        {boot && (
          <span>
            {formatBytes(boot.freeBytes)} free of {formatBytes(boot.totalBytes)}
          </span>
        )}
      </div>
    </div>
  );
}
