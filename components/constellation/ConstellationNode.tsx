import { memo } from "react";
import { Folder } from "lucide-react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { fileKindStyle } from "@/lib/fileIcons";
import type { FsEntry } from "@/types/entry";

export type OrbitNodeData = {
  label: string;
  diameter: number;
  entry: FsEntry | null; // null for the central "current folder" node
  selected: boolean;
};

export type OrbitNode = Node<OrbitNodeData, "orbit">;

// Visually hidden but real anchors — React Flow needs an actual source and
// target Handle per node to draw edges; without one it both spams console
// warnings and (observed in testing) destabilizes the node enough to break
// double-click detection.
const handleStyle = { opacity: 0, pointerEvents: "none" as const };

function ConstellationNodeImpl({ data }: NodeProps<OrbitNode>) {
  const { label, diameter, entry, selected } = data;
  const isCenter = entry === null;
  const { icon: Icon, color } = isCenter
    ? { icon: Folder, color: "var(--primary)" }
    : fileKindStyle[entry.kind];

  return (
    <div className="flex flex-col items-center gap-1.5" style={{ width: Math.max(diameter, 90) }}>
      <Handle type="target" position={Position.Top} style={handleStyle} />
      <Handle type="source" position={Position.Bottom} style={handleStyle} />
      <div
        className="rounded-full flex items-center justify-center transition-shadow"
        style={{
          width: diameter,
          height: diameter,
          background: isCenter
            ? "color-mix(in srgb, var(--primary) 16%, var(--graph-node-background))"
            : "var(--graph-node-background)",
          border: `1.5px solid ${selected ? "var(--graph-node-selected)" : isCenter ? "var(--primary)" : "var(--graph-node-border)"}`,
          boxShadow: selected || isCenter ? "var(--glow-primary)" : "none",
        }}
      >
        <Icon size={Math.max(16, diameter * 0.34)} color={color} />
      </div>
      <span
        className={`text-[11px] text-center truncate max-w-[104px] ${
          isCenter ? "font-semibold text-foreground" : "text-text-secondary"
        }`}
      >
        {label}
      </span>
      {!isCenter && entry?.isDir && (
        <span className="text-[9.5px] text-disabled-foreground -mt-1">
          {entry.childCount ?? 0} items
        </span>
      )}
    </div>
  );
}

export const ConstellationNode = memo(ConstellationNodeImpl);
