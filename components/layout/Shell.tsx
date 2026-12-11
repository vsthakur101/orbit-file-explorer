"use client";

import { useState } from "react";
import { useVolumes } from "@/lib/hooks/useVolumes";
import { useExplorer } from "@/lib/hooks/useExplorer";
import { TopBar } from "./TopBar";
import { Toolbar } from "./Toolbar";
import { Sidebar } from "./Sidebar";
import { Inspector } from "./Inspector";
import { StatusBar } from "./StatusBar";
import { DriveToast } from "@/components/ui/Toast";
import { ExplorerView } from "@/components/explorer/ExplorerView";
import { ConstellationView } from "@/components/constellation/ConstellationView";
import { StorageView } from "@/components/storage/StorageView";
import type { FsEntry } from "@/types/entry";
import type { Section } from "./Sidebar";

export function Shell({ initialPath }: { initialPath: string }) {
  const { volumes, justMounted, dismissToast } = useVolumes();
  const explorer = useExplorer(initialPath);
  const [section, setSection] = useState<Section>("explorer");

  const onActivate = (entry: FsEntry) => {
    if (entry.isDir) {
      explorer.navigateTo(entry.path);
    } else {
      explorer.openEntry(entry.path).catch(() => {});
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-background text-foreground overflow-hidden">
      <TopBar />
      <Toolbar path={explorer.path} onNavigate={explorer.navigateTo} onNavigateUp={explorer.navigateUp} />
      <div className="flex flex-1 min-h-0 items-stretch">
        <Sidebar
          volumes={volumes}
          activeSection={section}
          onSelectSection={setSection}
          onGoHome={() => {
            setSection("explorer");
            explorer.navigateTo(initialPath);
          }}
        />
        {section === "explorer" && (
          <ExplorerView
            entries={explorer.entries}
            loading={explorer.loading}
            error={explorer.error}
            selectedPath={explorer.selectedPath}
            onSelect={explorer.setSelectedPath}
            onActivate={onActivate}
          />
        )}
        {section === "constellation" && (
          <ConstellationView
            path={explorer.path}
            entries={explorer.entries}
            loading={explorer.loading}
            selectedPath={explorer.selectedPath}
            onSelect={explorer.setSelectedPath}
            onActivate={onActivate}
          />
        )}
        {section === "storage" && (
          <StorageView
            path={explorer.path}
            onNavigate={(path) => {
              setSection("explorer");
              explorer.navigateTo(path);
            }}
            onReveal={(path) => explorer.revealEntry(path).catch(() => {})}
            onTrash={(path) => explorer.trashEntry(path).catch(() => {})}
          />
        )}
        <Inspector
          selectedPath={explorer.selectedPath}
          onOpen={(path) => explorer.openEntry(path).catch(() => {})}
          onReveal={(path) => explorer.revealEntry(path).catch(() => {})}
          onRename={(path, newName) => explorer.renameEntry(path, newName).catch(() => {})}
          onTrash={(path) => explorer.trashEntry(path).catch(() => {})}
          onScan={(path) => {
            setSection("storage");
            explorer.navigateTo(path);
          }}
        />
      </div>
      <StatusBar volumes={volumes} />
      {justMounted && <DriveToast volume={justMounted} onDismiss={dismissToast} />}
    </div>
  );
}
