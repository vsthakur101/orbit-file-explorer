"use client";

import { CheckCircle2, X } from "lucide-react";
import type { Volume } from "@/types/volume";

export function DriveToast({ volume, onDismiss }: { volume: Volume; onDismiss: () => void }) {
  return (
    <div className="absolute right-5 bottom-[46px] w-[300px] bg-[#2c2c2e] rounded-xl p-3.5 shadow-2xl flex gap-3 items-start animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="w-[30px] h-[30px] rounded-full bg-success/15 flex items-center justify-center shrink-0 mt-0.5">
        <CheckCircle2 size={16} className="text-success" />
      </div>
      <div className="flex-1">
        <div className="text-white text-[13px] font-semibold">Drive connected</div>
        <div className="text-[#b8b8ba] text-[12px] mt-0.5 leading-snug">
          “{volume.name}” mounted and ready to browse.
        </div>
      </div>
      <button
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="text-[#8a8a8c] shrink-0 p-0.5 hover:text-white transition-colors"
      >
        <X size={12} />
      </button>
    </div>
  );
}
