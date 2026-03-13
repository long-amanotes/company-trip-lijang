import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { cn } from "@/lib/utils";

interface Tab {
  label: string;
  path: string;
}

interface AdminSectionHeaderProps {
  actions?: ReactNode;
  tabs: Tab[];
}

export function AdminSectionHeader({ tabs, actions }: AdminSectionHeaderProps) {
  if (tabs.length === 0) return null;

  return (
    <div className="border-b border-border/70 bg-background/88 backdrop-blur-0 sm:backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-1 lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                cn(
                  "shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
