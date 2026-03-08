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
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/95 px-4 py-2.5 shadow-2xl backdrop-blur-lg">
        <span className="text-xs font-medium text-slate-400">
          <span className="font-bold text-white">{selectedCount}</span> selected
        </span>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">{actions}</div>
        <button
          type="button"
          onClick={onClear}
          className="ml-1 rounded-lg p-1 text-slate-500 hover:bg-white/5 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
