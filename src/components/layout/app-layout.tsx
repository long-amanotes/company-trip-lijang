import { useGetIdentity, useLogout } from "@refinedev/core";
import { CalendarClock, FileText, Home, LogOut, MessageCircleQuestion, Plane, Shield, Users } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AppIdentity } from "@/types/app";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/hub", label: "Social Hub", icon: Users },
  { to: "/flights", label: "Flights", icon: Plane },
  { to: "/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/info", label: "Trip Guide", icon: FileText },
  { to: "/qna", label: "Q&A", icon: MessageCircleQuestion }
];

export function AppLayout() {
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { mutate: logout } = useLogout();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(108,43,255,0.28),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(255,79,139,0.20),_transparent_42%),linear-gradient(120deg,#f7f5ff_0%,#fdf7fb_45%,#f5f3ff_100%)]">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/45 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src="/logo-main.png" alt="Amanotes logo" className="h-9 w-9 rounded-xl" />
            <div>
              <p className="text-sm font-semibold">Amanotes Lijiang 2026</p>
              <p className="text-xs text-slate-600">Companion App</p>
            </div>
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-amanotes-gradient text-white shadow-[0_6px_20px_rgba(108,43,255,0.25)]"
                      : "text-slate-700 hover:bg-white/70"
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
            {identity?.role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-amanotes-gradient text-white shadow-[0_6px_20px_rgba(108,43,255,0.25)]"
                      : "text-slate-700 hover:bg-white/70"
                  )
                }
              >
                <Shield className="h-4 w-4" />
                Admin
              </NavLink>
            )}
          </div>

          <div className="flex items-center gap-2">
            {identity && (
              <>
                <p className="hidden text-sm text-slate-700 md:block">{identity.displayName || identity.email}</p>
                <Button variant="ghost" size="sm" onClick={() => logout()}>
                  <LogOut className="mr-1 h-4 w-4" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
