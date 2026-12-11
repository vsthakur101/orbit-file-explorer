"use client";

import { useMemo } from "react";
import { Scan, RefreshCw, FolderSearch, Trash2, Copy, HardDrive } from "lucide-react";
import type { EChartsOption, ECElementEvent } from "echarts";
import { useStorageScan } from "@/lib/hooks/useStorageScan";
import { formatBytes } from "@/lib/format";
import { chartColors } from "@/lib/chartTheme";
import { EChart } from "@/components/charts/EChart";
import type { TreemapNode } from "@/lib/scanner/summary";

export function StorageView({
  path,
  onNavigate,
  onTrash,
  onReveal,
}: {
  path: string;
  onNavigate: (path: string) => void;
  onTrash: (path: string) => void;
  onReveal: (path: string) => void;
}) {
  const { status, filesScanned, currentPath, summary, error, startScan } = useStorageScan(path);

  const donutOption = useMemo<EChartsOption>(() => {
    const byKind = summary?.byKind ?? [];
    return {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "item",
        valueFormatter: (v) => formatBytes(v as number),
      },
      series: [
        {
          type: "pie",
          radius: ["58%", "82%"],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: chartColors.surfaceRaised, borderWidth: 2, borderRadius: 4 },
          label: { show: false },
          emphasis: { scale: true, scaleSize: 4 },
          data: byKind.map((k) => ({
            name: k.kind,
            value: k.bytes,
            itemStyle: { color: chartColors.fileKind[k.kind] ?? chartColors.mutedForeground },
          })),
        },
      ],
    };
  }, [summary]);

  const treemapOption = useMemo(() => {
    const children = summary?.treemap.children ?? [];
    return {
      backgroundColor: "transparent",
      tooltip: { valueFormatter: (v: number) => formatBytes(v) },
      series: [
        {
          type: "treemap",
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          label: { show: true, color: chartColors.foreground, fontSize: 11, overflow: "truncate" },
          upperLabel: { show: false },
          itemStyle: { borderColor: chartColors.surfaceRaised, gapWidth: 2 },
          levels: [
            { itemStyle: { borderRadius: 6, gapWidth: 3 }, color: chartColors.categorical },
            { colorSaturation: [0.35, 0.6], itemStyle: { borderRadius: 3, gapWidth: 1 } },
          ],
          data: children,
        },
      ],
    };
  }, [summary]);

  const folderBarOption = useMemo<EChartsOption>(() => {
    const folders = [...(summary?.largestFolders ?? [])].reverse();
    return {
      backgroundColor: "transparent",
      grid: { left: 4, right: 44, top: 4, bottom: 4, containLabel: true },
      xAxis: { type: "value", show: false },
      yAxis: {
        type: "category",
        data: folders.map((f) => f.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: chartColors.textSecondary, fontSize: 11, width: 64, overflow: "truncate" },
      },
      series: [
        {
          type: "bar",
          data: folders.map((f) => f.bytes),
          barWidth: 14,
          itemStyle: { color: chartColors.primary, borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            color: chartColors.mutedForeground,
            fontSize: 10,
            formatter: (p) => formatBytes(p.value as number),
          },
        },
      ],
    };
  }, [summary]);

  if (status === "idle" || status === "failed") {
    return (
      <div className="flex-1 min-w-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center">
          <HardDrive size={26} className="text-primary" />
        </div>
        <div>
          <div className="text-[15px] font-semibold text-foreground">Storage Intelligence</div>
          <div className="text-[12.5px] text-muted-foreground mt-1 max-w-sm">
            Scan this folder to see a real size breakdown, the largest items inside it, and reclaimable
            developer caches — nothing here is estimated.
          </div>
        </div>
        {error && <div className="text-[12px] text-destructive">{error}</div>}
        <button
          onClick={startScan}
          className="flex items-center gap-2 text-[12.5px] font-medium bg-primary text-primary-foreground rounded-lg px-4 py-2 hover:bg-primary-hover active:scale-[0.97] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)]"
        >
          <Scan size={14} />
          Scan &quot;{path.split("/").pop() || path}&quot;
        </button>
      </div>
    );
  }

  if (status === "running") {
    return (
      <div className="flex-1 min-w-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center">
          <RefreshCw size={24} className="text-primary animate-spin" />
        </div>
        <div>
          <div className="text-[13.5px] font-semibold text-foreground">Scanning…</div>
          <div className="text-[12px] text-muted-foreground mt-1">{filesScanned.toLocaleString()} items scanned</div>
          {currentPath && (
            <div className="text-[10.5px] text-disabled-foreground mt-1 max-w-sm truncate font-mono">
              {currentPath}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const treemapClick = (params: ECElementEvent) => {
    const data = params.data as TreemapNode | undefined;
    if (data?.path) onNavigate(data.path);
  };
  const barClick = (params: ECElementEvent) => {
    const folders = [...summary.largestFolders].reverse();
    const folder = folders[params.dataIndex as number];
    if (folder) onNavigate(folder.path);
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-semibold text-foreground">
            {formatBytes(summary.totalBytes)} total
          </div>
          <div className="text-[11px] text-muted-foreground">
            {summary.fileCount.toLocaleString()} files · {summary.dirCount.toLocaleString()} folders
          </div>
        </div>
        <button
          onClick={startScan}
          className="flex items-center gap-1.5 text-[11.5px] text-text-secondary bg-surface-raised border border-border rounded-lg px-3 py-1.5 hover:bg-surface-hover active:scale-[0.97] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)]"
        >
          <RefreshCw size={12} />
          Rescan
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-surface border border-border p-3.5">
          <div className="text-[11px] font-semibold text-muted-foreground mb-1">Storage by type</div>
          <div className="relative">
            <EChart option={donutOption} height={180} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[13px] font-semibold text-foreground">{formatBytes(summary.totalBytes)}</div>
              <div className="text-[10px] text-disabled-foreground">total</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5">
            {summary.byKind.slice(0, 6).map((k) => (
              <div key={k.kind} className="flex items-center gap-1.5 text-[10.5px] text-text-secondary">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: chartColors.fileKind[k.kind] ?? chartColors.mutedForeground }}
                />
                {k.kind}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-border p-3.5">
          <div className="text-[11px] font-semibold text-muted-foreground mb-1">Largest folders</div>
          {summary.largestFolders.length === 0 ? (
            <div className="text-[11.5px] text-disabled-foreground py-6 text-center">No subfolders</div>
          ) : (
            <EChart option={folderBarOption} height={180} onElementClick={barClick} />
          )}
        </div>
      </div>

      <div className="rounded-xl bg-surface border border-border p-3.5">
        <div className="text-[11px] font-semibold text-muted-foreground mb-2">Storage map — click a box to open it</div>
        {summary.treemap.children && summary.treemap.children.length > 0 ? (
          <EChart option={treemapOption as unknown as EChartsOption} height={220} onElementClick={treemapClick} />
        ) : (
          <div className="text-[11.5px] text-disabled-foreground py-6 text-center">Nothing to map here</div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-surface border border-border p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] font-semibold text-muted-foreground">Developer caches (reclaimable)</div>
            {summary.reclaimableTotal > 0 && (
              <span className="text-[10.5px] text-warning font-medium">{formatBytes(summary.reclaimableTotal)}</span>
            )}
          </div>
          {summary.reclaimable.length === 0 ? (
            <div className="text-[11.5px] text-disabled-foreground py-3">None found</div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {summary.reclaimable.slice(0, 8).map((item) => (
                <div
                  key={item.path}
                  className="flex items-center gap-2 px-1.5 py-1 rounded-md hover:bg-surface-hover group"
                >
                  <button
                    onClick={() => onNavigate(item.path.split("/").slice(0, -1).join("/") || "/")}
                    className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left"
                  >
                    <span className="text-[11.5px] text-text-secondary truncate font-mono">{item.name}</span>
                    <span className="text-[10.5px] text-muted-foreground shrink-0">{formatBytes(item.bytes)}</span>
                  </button>
                  <button
                    onClick={() => onReveal(item.path)}
                    aria-label="Reveal in Finder"
                    className="opacity-0 group-hover:opacity-100 text-text-tertiary hover:text-foreground shrink-0 transition-opacity"
                  >
                    <FolderSearch size={12} />
                  </button>
                  <button
                    onClick={() => onTrash(item.path)}
                    aria-label="Move to Trash"
                    className="opacity-0 group-hover:opacity-100 text-text-tertiary hover:text-destructive shrink-0 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-surface border border-border p-3.5">
          <div className="flex items-center gap-1.5 mb-2">
            <Copy size={11} className="text-muted-foreground" />
            <div className="text-[11px] font-semibold text-muted-foreground">Duplicate candidates</div>
          </div>
          {summary.duplicateCandidates.length === 0 ? (
            <div className="text-[11.5px] text-disabled-foreground py-3">None found</div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {summary.duplicateCandidates.slice(0, 6).map((group) => (
                <div key={group.sizeBytes} className="text-[11px]">
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>{group.count} files · {formatBytes(group.sizeBytes)} each</span>
                    <span className="text-disabled-foreground">{formatBytes(group.sizeBytes * group.count)}</span>
                  </div>
                  <div className="text-[10px] text-disabled-foreground truncate font-mono">
                    {group.paths[0].split("/").pop()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-surface border border-border p-3.5">
          <div className="text-[11px] font-semibold text-muted-foreground mb-2">Largest files</div>
          {summary.largestFiles.length === 0 ? (
            <div className="text-[11.5px] text-disabled-foreground py-3">None found</div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {summary.largestFiles.slice(0, 6).map((f) => (
                <div key={f.path} className="flex items-center justify-between gap-2 px-1 py-0.5">
                  <span className="text-[11.5px] text-text-secondary truncate">{f.name}</span>
                  <span className="text-[10.5px] text-muted-foreground shrink-0">{formatBytes(f.bytes)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-background border border-dashed border-border p-3.5 text-[11.5px] text-disabled-foreground flex items-center">
          Storage growth over time, filesystem heatmaps, and duplicate content verification (byte-for-byte,
          not just matching size) arrive in a later pass.
        </div>
      </div>
    </div>
  );
}
