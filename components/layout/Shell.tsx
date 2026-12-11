"use client";

import { useVolumes } from "@/lib/hooks/useVolumes";
import { TopBar } from "./TopBar";
import { Toolbar } from "./Toolbar";
import { Sidebar } from "./Sidebar";
import { MainPlaceholder } from "./MainPlaceholder";
import { InspectorPlaceholder } from "./InspectorPlaceholder";
import { StatusBar } from "./StatusBar";
import { DriveToast } from "@/components/ui/Toast";

export function Shell() {
  const { volumes, justMounted, dismissToast } = useVolumes();

  return (
    <div className="relative w-full h-full flex flex-col bg-background text-foreground overflow-hidden">
      <TopBar />
      <Toolbar />
      <div className="flex flex-1 min-h-0 items-stretch">
        <Sidebar volumes={volumes} />
        <MainPlaceholder />
        <InspectorPlaceholder />
      </div>
      <StatusBar volumes={volumes} />
      {justMounted && <DriveToast volume={justMounted} onDismiss={dismissToast} />}
    </div>
  );
}
