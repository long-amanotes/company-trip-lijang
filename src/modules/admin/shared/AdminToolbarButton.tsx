import type { ButtonHTMLAttributes, ComponentType } from "react";

import { cn } from "@/lib/utils";

interface AdminToolbarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  active?: boolean;
  compact?: boolean;
  disabled?: boolean;
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  showLabel?: boolean;
  title?: string;
}

export function AdminToolbarButton({
  active = false,
  compact = false,
  disabled = false,
  icon: Icon,
  label,
  onClick,
  showLabel = false,
  title,
  ...props
}: AdminToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title ?? label}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-xl border px-2.5 text-xs font-medium transition-all",
        compact ? "min-w-[2.25rem] justify-center px-2" : "justify-start",
        active
          ? "border-primary/30 bg-primary/[0.12] text-foreground shadow-sm"
          : "border-transparent bg-transparent text-muted-foreground hover:border-border/70 hover:bg-white/75 hover:text-foreground dark:hover:bg-card/80",
        disabled && "cursor-not-allowed opacity-50",
      )}
      {...props}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {showLabel && <span className="truncate">{label}</span>}
    </button>
  );
}
