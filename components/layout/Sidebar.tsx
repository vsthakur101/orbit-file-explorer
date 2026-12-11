"use client";

import { Home, Folder, Share2, Database, History, Layers, HardDrive, Wifi, Disc } from "lucide-react";
import type { Volume } from "@/types/volume";
import { formatBytes } from "@/lib/format";

export type Section = "explorer" | "constellation" | "storage" | "timeline" | "workspaces";

const navItems: { label: string; icon: typeof Home; shortcut: string; section?: Section }[] = [
  { label: "Home", icon: Home, shortcut: "", section: "explorer" },
  { label: "Explorer", icon: Folder, shortcut: "⌘1", section: "explorer" },
  { label: "Constellation", icon: Share2, shortcut: "⌘2", section: "constellation" },
  { label: "Storage", icon: Database, shortcut: "⌘3", section: "storage" },
  { label: "Timeline", icon: History, shortcut: "⌘4", section: "timeline" },
  { label: "Workspaces", icon: Layers, shortcut: "⌘5", section: "workspaces" },
];

function volumeIcon(kind: Volume["kind"]) {
  if (kind === "network") return Wifi;
  if (kind === "disk-image") return Disc;
  return HardDrive;
}

export function Sidebar({
  volumes,
  activeSection,
  onSelectSection,
  onGoHome,
  onNavigate,
}: {
  volumes: Volume[];
  activeSection: Section;
  onSelectSection: (section: Section) => void;
  onGoHome: () => void;
  onNavigate: (path: string) => void;
}) {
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
        {navItems.map((item) => {
          const isActive = item.section && item.section === activeSection && item.label !== "Home";
          return (
            <button
              key={item.label}
              onClick={() => {
                if (item.label === "Home") onGoHome();
                else if (item.section) onSelectSection(item.section);
              }}
              disabled={!item.section}
              className={`flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-lg text-[13px] text-left transition-colors ${
                isActive
                  ? "bg-gradient-to-r from-primary/20 to-secondary/10 text-foreground shadow-[inset_0_0_0_1px_rgba(139,154,255,0.35)]"
                  : item.section
                    ? "text-text-secondary hover:bg-surface-hover"
                    : "text-disabled-foreground cursor-default"
              }`}
            >
              <item.icon size={16} className="shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.shortcut && (
                <span className="font-mono text-[10px] text-disabled-foreground">{item.shortcut}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div>
        <div className="text-[10.5px] font-semibold tracking-wide text-disabled-foreground px-2.5 py-1">
          LOCATIONS
        </div>
        {boot ? (
          <button
            onClick={onGoHome}
            title="Go to your home folder — the rest of this volume isn't accessible"
            className="w-full text-left rounded-lg bg-surface border border-divider px-2.5 py-2 hover:bg-surface-hover hover:border-border-strong transition-colors duration-[var(--duration-fast)]"
          >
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
          </button>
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
                <button
                  key={v.mountPath}
                  onClick={() => onNavigate(v.mountPath)}
                  title={`Browse ${v.name ?? v.mountPath}`}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] text-text-secondary text-left hover:bg-surface-hover hover:text-foreground transition-colors duration-[var(--duration-fast)]"
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="flex-1 truncate">{v.name ?? v.mountPath}</span>
                  <span className="text-[10px] text-disabled-foreground">{formatBytes(v.totalBytes)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
