import { HardDrive, ChevronRight } from "lucide-react";

export function Breadcrumb({
  path,
  onNavigate,
}: {
  path: string;
  onNavigate: (path: string) => void;
}) {
  const segments = path.split("/").filter(Boolean);

  return (
    <div className="flex items-center gap-1 text-[12.5px] text-muted-foreground min-w-0 overflow-hidden">
      <button
        onClick={() => onNavigate("/")}
        className="flex items-center gap-1.5 text-foreground font-semibold bg-surface-hover rounded-md px-2.5 py-1 shrink-0 hover:bg-surface-raised transition-colors"
      >
        <HardDrive size={13} />
        Macintosh HD
      </button>
      {segments.map((seg, i) => {
        const segPath = "/" + segments.slice(0, i + 1).join("/");
        const isLast = i === segments.length - 1;
        return (
          <span key={segPath} className="flex items-center gap-1 min-w-0">
            <ChevronRight size={12} className="shrink-0 text-disabled-foreground" />
            <button
              onClick={() => onNavigate(segPath)}
              className={`truncate rounded-md px-2 py-1 transition-colors ${
                isLast
                  ? "text-foreground font-semibold bg-surface-hover"
                  : "hover:bg-surface-hover hover:text-foreground"
              }`}
            >
              {seg}
            </button>
          </span>
        );
      })}
    </div>
  );
}
