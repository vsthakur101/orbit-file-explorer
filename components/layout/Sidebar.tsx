"use client";

import { Home, Folder, Share2, Database, History, Layers, HardDrive, Wifi, Disc } from "lucide-react";
import type { Volume } from "@/types/volume";
import { formatBytes } from "@/lib/format";

const navItems = [
  { label: "Home", icon: Home, shortcut: "" },
  { label: "Explorer", icon: Folder, shortcut: "⌘1", active: true },
  { label: "Constellation", icon: Share2, shortcut: "⌘2" },
  { label: "Storage", icon: Database, shortcut: "⌘3" },
  { label: "Timeline", icon: History, shortcut: "⌘4" },
  { label: "Workspaces", icon: Layers, shortcut: "›" },
];

function volumeIcon(kind: Volume["kind"]) {
  if (kind === "network") return Wifi;
  if (kind === "disk-image") return Disc;
  return HardDrive;
}

export function Sidebar({ volumes }: { volumes: Volume[] }) {
  const internal = volumes.filter((v) => v.kind === "internal");
  const external = volumes.filter((v) => v.kind !== "internal");
  const boot = internal[0];
  const usedPct =
    boot?.totalBytes && boot?.freeBytes
      ? Math.round(((boot.totalBytes - boot.freeBytes) / boot.totalBytes) * 100)
      : null;

  return (
    <div className="w-[252px] shrink-0 bg-sidebar border-r border-border overflow-y-auto p-3 flex flex-col gap-3.5">
      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-lg text-[13px] text-left transition-colors ${
              item.active
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 text-foreground shadow-[inset_0_0_0_1px_rgba(139,154,255,0.35)]"
                : "text-text-secondary hover:bg-surface-hover"
            }`}
          >
            <item.icon size={16} className="shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.shortcut && (
              <span className="font-mono text-[10px] text-disabled-foreground">{item.shortcut}</span>
            )}
          </button>
        ))}
      </nav>

      <div>
        <div className="text-[10.5px] font-semibold tracking-wide text-disabled-foreground px-2.5 py-1">
          LOCATIONS
        </div>
        {boot ? (
          <div className="rounded-lg bg-surface border border-divider px-2.5 py-2">
            <div className="flex items-center gap-2 text-[12.5px] font-medium">
              <HardDrive size={15} className="text-muted-foreground" />
              {boot.name ?? "Macintosh HD"}
            </div>
            {usedPct != null && (
              <>
                <div className="h-[5px] rounded-full bg-surface-hover mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] text-muted-foreground mt-1">
                  <span>{formatBytes((boot.totalBytes ?? 0) - (boot.freeBytes ?? 0))} of {formatBytes(boot.totalBytes)} used</span>
                  <span>{usedPct}%</span>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="px-2.5 text-[11.5px] text-disabled-foreground">Loading…</div>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-disabled-foreground">
          EXTERNAL DRIVES
          <span className="relative w-1.5 h-1.5 rounded-full bg-success">
            <span className="absolute inset-0 rounded-full bg-success animate-ping" />
          </span>
        </div>
        {external.length === 0 ? (
          <div className="px-2.5 text-[11.5px] text-disabled-foreground">
            None connected — plug in a drive to see it appear here.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {external.map((v) => {
              const Icon = volumeIcon(v.kind);
              return (
                <div
                  key={v.mountPath}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] text-text-secondary"
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="flex-1 truncate">{v.name ?? v.mountPath}</span>
                  <span className="text-[10px] text-disabled-foreground">{formatBytes(v.totalBytes)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
