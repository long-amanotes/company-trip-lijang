import { X } from "lucide-react";
import type { ReactNode } from "react";

interface AdminBulkActionBarProps {
  selectedCount: number;
  actions: ReactNode;
  onClear: () => void;
}

export function AdminBulkActionBar({ selectedCount, actions, onClear }: AdminBulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-background/95 px-4 py-2.5 shadow-2xl backdrop-blur-lg">
        <span className="text-xs font-medium text-muted-foreground">
          <span className="font-bold text-foreground">{selectedCount}</span> selected
        </span>
        <div className="h-4 w-px bg-accent/80" />
        <div className="flex items-center gap-2">{actions}</div>
        <button
          type="button"
          onClick={onClear}
          className="ml-1 rounded-lg p-1 text-muted-foreground hover:bg-accent/60 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
