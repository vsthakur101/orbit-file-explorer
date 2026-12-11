import { EventEmitter } from "node:events";

export type OrbitEvent =
  | { type: "volume-mounted"; volume: VolumeRecord }
  | { type: "volume-unmounted"; mountPath: string }
  | { type: "scan-started"; scanId: number; rootPath: string }
  | { type: "scan-progress"; scanId: number; rootPath: string; filesScanned: number; currentPath: string }
  | { type: "scan-complete"; scanId: number; rootPath: string; filesScanned: number; totalBytes: number }
  | { type: "scan-failed"; scanId: number; rootPath: string; error: string }
  | {
      type: "fs-activity";
      watchedPath: string;
      eventType: "created" | "modified" | "deleted";
      path: string;
      name: string;
      occurredAt: string;
    };

export interface VolumeRecord {
  mountPath: string;
  name: string;
  kind: "internal" | "external" | "network" | "disk-image" | "unknown";
  totalBytes: number | null;
  freeBytes: number | null;
  connectedAt: string;
}

// Singleton guarded on globalThis — same reasoning as lib/db/client.ts:
// survive Next.js dev's module hot-reloading without creating duplicate emitters.
declare global {
  // eslint-disable-next-line no-var
  var __orbitBus: EventEmitter | undefined;
}

export function getBus(): EventEmitter {
  if (!globalThis.__orbitBus) {
    globalThis.__orbitBus = new EventEmitter();
    globalThis.__orbitBus.setMaxListeners(50);
  }
  return globalThis.__orbitBus;
}

export function emitEvent(event: OrbitEvent) {
  getBus().emit("event", event);
}
