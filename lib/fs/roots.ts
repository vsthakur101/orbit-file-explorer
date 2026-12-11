import os from "node:os";
import { listActiveVolumes } from "@/lib/db/volumesRepo";

/**
 * Directories the app is allowed to read/operate inside. Phase 2 has no
 * onboarding/root-picker UI yet, so this authorizes the user's home
 * directory plus every currently-mounted EXTERNAL/network volume — revisit
 * once a real root-selection flow exists (docs/ARCHITECTURE.md §6).
 *
 * Internal volumes are deliberately excluded here even though they're
 * tracked for the sidebar: the boot volume's mount path is "/" itself (and
 * its APFS firmlink siblings resolve to effectively the same tree), so
 * authorizing it as a root would authorize the *entire filesystem* —
 * /etc, /System, /private, everything — not just the user's own files.
 */
export function getAuthorizedRoots(): string[] {
  const roots = new Set<string>([os.homedir()]);
  for (const v of listActiveVolumes()) {
    if (v.kind !== "internal" && v.mount_path && v.mount_path !== "/") {
      roots.add(v.mount_path);
    }
  }
  return [...roots];
}
