"use client";

import { useCallback, useEffect, useState } from "react";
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
import { TimelineView } from "@/components/timeline/TimelineView";
import { WorkspacesView } from "@/components/workspaces/WorkspacesView";
import { CommandPalette } from "@/components/palette/CommandPalette";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import type { FsEntry } from "@/types/entry";
import type { Section } from "./Sidebar";

const SECTION_SHORTCUTS: Record<string, Section> = {
  "1": "explorer",
  "2": "constellation",
  "3": "storage",
  "4": "timeline",
  "5": "workspaces",
};

export function Shell({ initialPath }: { initialPath: string }) {
  const { volumes, justMounted, dismissToast } = useVolumes();
  const explorer = useExplorer(initialPath);
  const [section, setSection] = useState<Section>("explorer");
  // Tracks the last non-"workspaces" section, so "Save current location" from
  // the Workspaces panel saves the view you came from, not "workspaces" itself.
  const [lastContentSection, setLastContentSection] = useState<Section>("explorer");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const selectSection = useCallback((next: Section) => {
    setSection(next);
    if (next !== "workspaces") setLastContentSection(next);
  }, []);

  const openLocation = useCallback(
    (path: string, targetSection: Section) => {
      selectSection(targetSection);
      explorer.navigateTo(path);
    },
    [explorer, selectSection],
  );

  const onActivate = (entry: FsEntry) => {
    if (entry.isDir) {
      explorer.navigateTo(entry.path);
    } else {
      explorer.openEntry(entry.path).catch(() => {});
    }
  };

  const goHome = useCallback(() => {
    selectSection("explorer");
    explorer.navigateTo(initialPath);
  }, [explorer, initialPath, selectSection]);

  const scanPath = useCallback(
    (path: string) => {
      selectSection("storage");
      explorer.navigateTo(path);
    },
    [explorer, selectSection],
  );

  const selectInContext = useCallback(
    async (filePath: string) => {
      selectSection("explorer");
      const parent = filePath.split("/").slice(0, -1).join("/") || "/";
      await explorer.navigateTo(parent);
      explorer.setSelectedPath(filePath);
    },
    [explorer, selectSection],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (!meta) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      if (e.key === ",") {
        e.preventDefault();
        setSettingsOpen((o) => !o);
        return;
      }
      if (SECTION_SHORTCUTS[e.key]) {
        e.preventDefault();
        selectSection(SECTION_SHORTCUTS[e.key]);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectSection]);

  return (
    <div className="relative w-full h-full flex flex-col bg-background text-foreground overflow-hidden">
      <TopBar onOpenSearch={() => setPaletteOpen(true)} onOpenSettings={() => setSettingsOpen(true)} />
      <Toolbar path={explorer.path} onNavigate={explorer.navigateTo} onNavigateUp={explorer.navigateUp} />
      <div className="flex flex-1 min-h-0 items-stretch">
        <Sidebar
          volumes={volumes}
          activeSection={section}
          onSelectSection={selectSection}
          onGoHome={goHome}
          onNavigate={(path) => openLocation(path, "explorer")}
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
              selectSection("explorer");
              explorer.navigateTo(path);
            }}
            onReveal={(path) => explorer.revealEntry(path).catch(() => {})}
            onTrash={(path) => explorer.trashEntry(path).catch(() => {})}
          />
        )}
        {section === "timeline" && (
          <TimelineView
            path={explorer.path}
            onSelect={(path) => void selectInContext(path)}
            onNavigate={(path) => {
              selectSection("explorer");
              explorer.navigateTo(path);
            }}
          />
        )}
        {section === "workspaces" && (
          <WorkspacesView currentPath={explorer.path} currentSection={lastContentSection} onOpen={openLocation} />
        )}
        <Inspector
          selectedPath={explorer.selectedPath}
          onOpen={(path) => explorer.openEntry(path).catch(() => {})}
          onReveal={(path) => explorer.revealEntry(path).catch(() => {})}
          onRename={(path, newName) => explorer.renameEntry(path, newName).catch(() => {})}
          onTrash={(path) => explorer.trashEntry(path).catch(() => {})}
          onScan={scanPath}
        />
      </div>
      <StatusBar volumes={volumes} />
      {justMounted && <DriveToast volume={justMounted} onDismiss={dismissToast} />}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        currentPath={explorer.path}
        onNavigate={(path) => {
          selectSection("explorer");
          explorer.navigateTo(path);
        }}
        onSelect={(path) => void selectInContext(path)}
        onSwitchSection={selectSection}
        onGoHome={goHome}
        onRescan={scanPath}
        onReveal={(path) => explorer.revealEntry(path).catch(() => {})}
      />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
