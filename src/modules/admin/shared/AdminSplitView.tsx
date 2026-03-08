import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AdminSplitViewProps {
  leftPanel: ReactNode;
  centerPanel: ReactNode;
  rightPanel?: ReactNode;
  leftWidth?: string;
  rightWidth?: string;
}

export function AdminSplitView({
  leftPanel,
  centerPanel,
  rightPanel,
  leftWidth = "w-56",
  rightWidth = "w-[480px]",
}: AdminSplitViewProps) {
  return (
    <div className="flex h-[calc(100vh-12rem)] gap-0 overflow-hidden rounded-lg border border-white/[0.06]">
      <div className={cn("shrink-0 border-r border-white/[0.06] overflow-y-auto custom-scrollbar", leftWidth)}>
        {leftPanel}
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {centerPanel}
      </div>
      {rightPanel && (
        <div className={cn("shrink-0 border-l border-white/[0.06] overflow-y-auto custom-scrollbar", rightWidth)}>
          {rightPanel}
        </div>
      )}
    </div>
  );
}
