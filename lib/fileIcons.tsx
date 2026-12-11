import {
  Folder,
  Code2,
  Settings2,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  FileText,
  Database,
  AppWindow,
  EyeOff,
  type LucideIcon,
} from "lucide-react";
import type { FileKind } from "./fs/classify";

// Colors are the exact --file-* tokens from docs/DESIGN_SYSTEM.md §19
// (ported into styles/tokens.css) — referenced live via var() so this file
// can never drift from the token source of truth.
export const fileKindStyle: Record<FileKind, { icon: LucideIcon; color: string }> = {
  folder: { icon: Folder, color: "var(--file-folder)" },
  code: { icon: Code2, color: "var(--file-code)" },
  config: { icon: Settings2, color: "var(--file-config)" },
  image: { icon: ImageIcon, color: "var(--file-image)" },
  video: { icon: Video, color: "var(--file-video)" },
  audio: { icon: Music, color: "var(--file-audio)" },
  archive: { icon: Archive, color: "var(--file-archive)" },
  document: { icon: FileText, color: "var(--file-document)" },
  database: { icon: Database, color: "var(--file-database)" },
  executable: { icon: AppWindow, color: "var(--file-executable)" },
  system: { icon: EyeOff, color: "var(--file-system)" },
};
