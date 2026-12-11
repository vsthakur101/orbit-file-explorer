"use client";

import { useMemo, useRef } from "react";
import { ReactFlow, ReactFlowProvider, Background, BackgroundVariant, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Share2 } from "lucide-react";
import type { FsEntry } from "@/types/entry";
import { buildRadialLayout } from "@/lib/graph/constellation";
import { ConstellationNode, type OrbitNode } from "./ConstellationNode";

const nodeTypes = { orbit: ConstellationNode };

export function ConstellationView({
  path,
  entries,
  loading,
  selectedPath,
  onSelect,
  onActivate,
}: {
  path: string;
  entries: FsEntry[];
  loading: boolean;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  onActivate: (entry: FsEntry) => void;
}) {
  const { nodes, edges, overflowCount } = useMemo(() => {
    const layout = buildRadialLayout(path, entries);

    const nodes: OrbitNode[] = [
      {
        id: layout.center.id,
        type: "orbit",
        position: { x: layout.center.x, y: layout.center.y },
        data: { label: layout.center.label, diameter: layout.center.diameter, entry: null, selected: false },
        draggable: false,
        selectable: false,
      },
      ...layout.satellites.map((n): OrbitNode => ({
        id: n.id,
        type: "orbit",
        position: { x: n.x, y: n.y },
        data: { label: n.label, diameter: n.diameter, entry: n.entry, selected: n.id === selectedPath },
        draggable: false,
      })),
    ];

    const edges: Edge[] = layout.satellites.map((n) => {
      const active = n.id === selectedPath;
      return {
        id: `e-${n.id}`,
        source: layout.center.id,
        target: n.id,
        type: "straight",
        style: { stroke: active ? "var(--graph-edge-active)" : "var(--graph-edge-default)", strokeWidth: 1.5 },
      };
    });

    return { nodes, edges, overflowCount: layout.overflowCount };
  }, [path, entries, selectedPath]);

  // React Flow's onNodeDoubleClick relies on the browser's native `dblclick`
  // event, which doesn't reliably reach it through React Flow's own
  // pointer-event handling (observed directly: plain onNodeClick fires
  // every time, but a genuine double-click never triggers
  // onNodeDoubleClick). Detecting the double-click ourselves off the
  // (reliable) single-click handler sidesteps that entirely.
  const lastClick = useRef<{ id: string; time: number } | null>(null);
  const DOUBLE_CLICK_MS = 400;

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-divider">
        <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <Share2 size={12} />
          {loading ? "Loading…" : `${entries.length} item${entries.length === 1 ? "" : "s"}`}
        </span>
        {overflowCount > 0 && (
          <span className="text-[11px] text-disabled-foreground">
            +{overflowCount} more not shown — switch to Table view to see everything
          </span>
        )}
      </div>
      <div className="flex-1" style={{ background: "var(--graph-background)" }}>
        <ReactFlowProvider>
          <ReactFlow
            key={path}
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            minZoom={0.2}
            maxZoom={1.5}
            zoomOnDoubleClick={false}
            nodesConnectable={false}
            elementsSelectable
            onNodeClick={(_, node) => {
              const entry = (node as OrbitNode).data.entry;
              if (!entry) return;
              onSelect(entry.path);

              const now = Date.now();
              const last = lastClick.current;
              if (last && last.id === node.id && now - last.time < DOUBLE_CLICK_MS) {
                lastClick.current = null;
                onActivate(entry);
              } else {
                lastClick.current = { id: node.id, time: now };
              }
            }}
            onPaneClick={() => onSelect("")}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--graph-grid-color)" />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </div>
  );
}
