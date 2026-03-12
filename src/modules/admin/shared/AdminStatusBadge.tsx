import { cn } from "@/lib/utils";

type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral";

interface AdminStatusBadgeProps {
  status: string;
  variant?: BadgeVariant;
}

const autoVariant: Record<string, BadgeVariant> = {
  submitted: "success",
  complete: "success",
  published: "success",
  active: "success",
  pending: "warning",
  scheduled: "warning",
  draft: "warning",
  missing: "error",
  expired: "error",
  inactive: "neutral",
  archived: "neutral",
};

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  error: "bg-red-500/10 text-red-400 border-red-500/20",
  info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  neutral: "bg-muted/70 text-muted-foreground border-border",
};

export function AdminStatusBadge({ status, variant }: AdminStatusBadgeProps) {
  const resolved = variant || autoVariant[status.toLowerCase()] || "neutral";
  return (
    <span className={cn("inline-flex items-center rounded-md border px-1.5 py-0.5 typography-label font-semibold uppercase tracking-wider", variantClasses[resolved])}>
      {status}
    </span>
  );
}
