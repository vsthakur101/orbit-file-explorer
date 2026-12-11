"use client";

import { History, FilePlus2, FilePen, FileX2, Radio } from "lucide-react";
import { useTimeline } from "@/lib/hooks/useTimeline";
import { fileKindStyle } from "@/lib/fileIcons";
import { formatBytes, formatRelativeTime, formatDate } from "@/lib/format";

const eventStyle = {
  created: { icon: FilePlus2, color: "var(--success)", label: "created" },
  modified: { icon: FilePen, color: "var(--primary)", label: "modified" },
  deleted: { icon: FileX2, color: "var(--destructive)", label: "deleted" },
};

export function TimelineView({
  path,
  onSelect,
  onNavigate,
}: {
  path: string;
  onSelect: (path: string) => void;
  onNavigate: (path: string) => void;
}) {
  const { log, recent, watching } = useTimeline(path);

  return (
    <div className="flex-1 min-w-0 overflow-y-auto p-4 flex flex-col gap-4">
      <div className="rounded-xl bg-surface border border-border p-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            <Radio size={12} className={watching ? "text-success" : "text-disabled-foreground"} />
            Live activity in &quot;{path.split("/").pop() || path}&quot;
          </div>
          {watching && (
            <span className="relative w-1.5 h-1.5 rounded-full bg-success">
              <span className="absolute inset-0 rounded-full bg-success animate-ping" />
            </span>
          )}
        </div>

        {log.length === 0 ? (
          <div className="text-[11.5px] text-disabled-foreground py-6 text-center">
            Watching for real changes to this folder — create, edit, or delete something inside it to see it
            appear here live.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {log.map((e, i) => {
              const { icon: Icon, color, label } = eventStyle[e.eventType];
              return (
                <button
                  key={`${e.path}-${e.occurredAt}-${i}`}
                  onClick={() => onSelect(e.path)}
                  className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-md hover:bg-surface-hover text-left"
                >
                  <Icon size={13} color={color} className="shrink-0" />
                  <span className="text-[11.5px] text-text-secondary truncate flex-1">
                    {e.name} <span className="text-disabled-foreground">{label}</span>
                  </span>
                  <span className="text-[10px] text-disabled-foreground shrink-0">
                    {formatRelativeTime(e.occurredAt)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl bg-surface border border-border p-3.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground mb-2">
          <History size={12} />
          Recently modified across your scans
        </div>
        {recent.length === 0 ? (
          <div className="text-[11.5px] text-disabled-foreground py-6 text-center">
            Scan a folder (from the Storage section, or the Inspector) to populate this from real file
            timestamps.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {recent.map((item) => {
              const { icon: Icon, color } = fileKindStyle[item.kind];
              return (
                <button
                  key={item.path}
                  onClick={() => (item.isDir ? onNavigate(item.path) : onSelect(item.path))}
                  className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-md hover:bg-surface-hover text-left"
                >
                  <Icon size={13} color={color} className="shrink-0" />
                  <span className="text-[11.5px] text-text-secondary truncate flex-1">{item.name}</span>
                  {!item.isDir && (
                    <span className="text-[10px] text-muted-foreground shrink-0">{formatBytes(item.bytes)}</span>
                  )}
                  <span className="text-[10px] text-disabled-foreground shrink-0 w-24 text-right">
                    {formatDate(item.modifiedAt)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
