import type { LucideIcon } from "lucide-react";

interface AdminEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function AdminEmptyState({ icon: Icon, title, description, action }: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-xl bg-card/80 p-3">
        <Icon className="h-8 w-8 text-muted-foreground/80" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-foreground/85">{title}</h3>
      {description && <p className="mt-1 max-w-xs text-xs text-muted-foreground">{description}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 rounded-lg bg-accent/80 px-4 py-2 text-xs font-medium text-foreground hover:bg-accent"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
