export interface Volume {
  mountPath: string;
  name: string | null;
  kind: "internal" | "external" | "network" | "disk-image" | "unknown" | null;
  totalBytes: number | null;
  freeBytes: number | null;
  connectedAt: string | null;
}
