import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  href?: string;
  variant?: "default" | "warning" | "error" | "success";
}

const variantStyles = {
  default: "border-white/[0.06] bg-white/[0.03]",
  warning: "border-amber-500/20 bg-amber-500/[0.05]",
  error: "border-red-500/20 bg-red-500/[0.05]",
  success: "border-emerald-500/20 bg-emerald-500/[0.05]",
};

const iconVariantStyles = {
  default: "text-slate-400",
  warning: "text-amber-400",
  error: "text-red-400",
  success: "text-emerald-400",
};

export function AdminStatCard({ title, value, icon: Icon, href, variant = "default" }: AdminStatCardProps) {
  const content = (
    <div className={cn("rounded-xl border p-4 transition-colors", variantStyles[variant], href && "hover:bg-white/[0.05] cursor-pointer")}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-white">{value}</p>
        </div>
        <Icon className={cn("h-5 w-5", iconVariantStyles[variant])} />
      </div>
    </div>
  );

  if (href) {
    return <Link to={href}>{content}</Link>;
  }
  return content;
}
