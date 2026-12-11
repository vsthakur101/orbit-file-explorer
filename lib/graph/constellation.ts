import type { FsEntry } from "@/types/entry";

const MIN_D = 44;
const MAX_D = 110;
const FILE_REF_MAX = 500 * 1024 * 1024; // 500 MB maps to the largest file node
const DIR_REF_MAX = 400; // 400 direct children maps to the largest folder node

const MAX_NODES = 24; // keep the graph legible; see docs/ARCHITECTURE.md §12.6

function logScale(value: number, refMax: number): number {
  const t = Math.min(1, Math.log10(value + 1) / Math.log10(refMax + 1));
  return MIN_D + t * (MAX_D - MIN_D);
}

/** Node diameter, in px, from real data — size_bytes for files, shallow
 *  child count for folders (the recursive scanner that gives folders a true
 *  size_bytes lands in Phase 4; see docs/ARCHITECTURE.md §5). */
export function nodeDiameter(entry: FsEntry): number {
  if (entry.isDir) return logScale(entry.childCount ?? 0, DIR_REF_MAX);
  return logScale(entry.size ?? 0, FILE_REF_MAX);
}

function weight(entry: FsEntry): number {
  return entry.isDir ? (entry.childCount ?? 0) : (entry.size ?? 0);
}

export interface ConstellationNode {
  id: string;
  entry: FsEntry | null; // null for the central "current folder" node
  label: string;
  diameter: number;
  x: number;
  y: number;
}

export interface ConstellationLayout {
  center: ConstellationNode;
  satellites: ConstellationNode[];
  overflowCount: number;
}

/** Deterministic single-ring radial layout: the current folder at the
 *  center, its (capped, heaviest-first) children arranged evenly around it. */
export function buildRadialLayout(path: string, entries: FsEntry[]): ConstellationLayout {
  const sorted = [...entries].sort((a, b) => weight(b) - weight(a));
  const shown = sorted.slice(0, MAX_NODES);
  const overflowCount = Math.max(0, sorted.length - shown.length);

  const segments = shown.map((entry) => entry.name.split("/").pop() || entry.name);
  const label = path.split("/").filter(Boolean).pop() ?? "Home";

  const center: ConstellationNode = { id: "__center__", entry: null, label, diameter: 130, x: 0, y: 0 };

  const n = shown.length;
  const avgDiameter = n ? shown.reduce((sum, e) => sum + nodeDiameter(e), 0) / n : 0;
  const radius = Math.max(220, (n * (avgDiameter + 36)) / (2 * Math.PI));

  const satellites: ConstellationNode[] = shown.map((entry, i) => {
    const angle = (i / Math.max(n, 1)) * 2 * Math.PI - Math.PI / 2;
    return {
      id: entry.path,
      entry,
      label: segments[i],
      diameter: nodeDiameter(entry),
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  });

  return { center, satellites, overflowCount };
}
