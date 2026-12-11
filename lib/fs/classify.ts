export type FileKind =
  | "folder"
  | "code"
  | "config"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "document"
  | "database"
  | "executable"
  | "system";

const CODE_EXT = new Set([
  "js", "jsx", "ts", "tsx", "mjs", "cjs", "py", "rb", "go", "rs", "c", "h",
  "cpp", "cc", "hpp", "java", "kt", "swift", "m", "mm", "php", "sh", "bash",
  "zsh", "pl", "lua", "r", "scala", "vue", "svelte", "html", "css", "scss",
  "sass", "less", "graphql", "sql",
]);
const CONFIG_EXT = new Set([
  "json", "yaml", "yml", "toml", "env", "ini", "conf", "plist", "lock",
  "xml", "cfg",
]);
const IMAGE_EXT = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "svg", "heic", "heif", "bmp", "tiff",
  "tif", "ico", "raw",
]);
const VIDEO_EXT = new Set(["mp4", "mov", "avi", "mkv", "webm", "m4v", "flv"]);
const AUDIO_EXT = new Set(["mp3", "wav", "flac", "aac", "m4a", "ogg", "aiff"]);
const ARCHIVE_EXT = new Set(["zip", "tar", "gz", "tgz", "bz2", "7z", "rar", "dmg", "iso"]);
const DOCUMENT_EXT = new Set([
  "pdf", "doc", "docx", "txt", "md", "rtf", "pages", "xls", "xlsx", "csv",
  "ppt", "pptx", "key", "numbers",
]);
const DATABASE_EXT = new Set(["sqlite", "sqlite3", "db"]);
const EXECUTABLE_EXT = new Set(["app", "command", "pkg"]);

export function classify(name: string, isDir: boolean): FileKind {
  if (isDir) return "folder";
  if (name.startsWith(".")) return "system";
  const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  if (EXECUTABLE_EXT.has(ext)) return "executable";
  if (DATABASE_EXT.has(ext)) return "database";
  if (ARCHIVE_EXT.has(ext)) return "archive";
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  if (AUDIO_EXT.has(ext)) return "audio";
  if (CONFIG_EXT.has(ext)) return "config";
  if (CODE_EXT.has(ext)) return "code";
  if (DOCUMENT_EXT.has(ext)) return "document";
  return "document";
}
