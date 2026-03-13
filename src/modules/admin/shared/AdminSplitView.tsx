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
    <div className="flex min-h-[32rem] flex-col gap-0 overflow-hidden rounded-lg border border-border/70 xl:h-[calc(var(--app-dvh)-12rem)] xl:flex-row">
      <div className={cn("max-h-[18rem] shrink-0 overflow-y-auto border-b border-border/70 custom-scrollbar xl:max-h-none xl:border-b-0 xl:border-r", leftWidth)}>
        {leftPanel}
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {centerPanel}
      </div>
      {rightPanel && (
        <div className={cn("max-h-[22rem] shrink-0 overflow-y-auto border-t border-border/70 custom-scrollbar xl:max-h-none xl:border-l xl:border-t-0", rightWidth)}>
          {rightPanel}
        </div>
      )}
    </div>
  );
}
