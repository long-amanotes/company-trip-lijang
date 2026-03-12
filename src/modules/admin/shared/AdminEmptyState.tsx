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
    <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-border/80 bg-card/45 px-6 py-16 text-center">
      <div className="rounded-2xl border border-border/70 bg-background/85 p-4 shadow-sm">
        <Icon className="h-8 w-8 text-muted-foreground/80" />
      </div>
      <h3 className="mt-5 text-base font-semibold text-foreground/90">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-5 rounded-xl border border-border/70 bg-background/90 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
