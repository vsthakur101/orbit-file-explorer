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

export const fileKindStyle: Record<FileKind, { icon: LucideIcon; color: string }> = {
  folder: { icon: Folder, color: "#60A5FA" },
  code: { icon: Code2, color: "#2DD4BF" },
  config: { icon: Settings2, color: "#A3E635" },
  image: { icon: ImageIcon, color: "#C084FC" },
  video: { icon: Video, color: "#F472B6" },
  audio: { icon: Music, color: "#F472B6" },
  archive: { icon: Archive, color: "#FBBF24" },
  document: { icon: FileText, color: "#CBD5E1" },
  database: { icon: Database, color: "#38BDF8" },
  executable: { icon: AppWindow, color: "#34D399" },
  system: { icon: EyeOff, color: "#64748B" },
};
