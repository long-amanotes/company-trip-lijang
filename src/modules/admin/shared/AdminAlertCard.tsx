import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

interface AdminAlertCardProps {
  title: string;
  count: number;
  severity: "warning" | "error" | "info";
  href: string;
  icon: LucideIcon;
}

const severityStyles = {
  warning: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  error: "text-red-400 bg-red-500/10 border-red-500/20",
  info: "text-blue-400 bg-blue-500/10 border-blue-500/20",
};

const badgeStyles = {
  warning: "bg-amber-500/20 text-amber-400",
  error: "bg-red-500/20 text-red-400",
  info: "bg-blue-500/20 text-blue-400",
};

export function AdminAlertCard({ title, count, severity, href, icon: Icon }: AdminAlertCardProps) {
  if (count === 0) return null;

  return (
    <Link
      to={href}
      className={cn("flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors hover:bg-card/70", severityStyles[severity])}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-xs font-medium text-foreground/85">{title}</span>
      <span className={cn("rounded-full px-2 py-0.5 typography-label font-bold", badgeStyles[severity])}>{count}</span>
    </Link>
  );
}
