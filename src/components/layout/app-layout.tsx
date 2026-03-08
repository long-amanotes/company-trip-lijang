import { useGetIdentity, useLogout } from "@refinedev/core";
import { CalendarClock, FileText, Home, LogOut, Menu, MessageCircleQuestion, Plane, Shield, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";

import { getDesktopNavLinkClasses, getHeaderInnerClasses, getHeaderShellClasses } from "@/components/layout/app-header-styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useScrolled } from "@/shared/hooks/use-scrolled";
import type { AppIdentity } from "@/types/app";

const navItems = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/flights", label: "Flights", icon: Plane },
  { to: "/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/info", label: "Trip Guide", icon: FileText },
  { to: "/qna", label: "Q&A", icon: MessageCircleQuestion }
];

export function AppLayout() {
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();
  const scrolled = useScrolled(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const allNavItems = useMemo(() => {
    if (identity?.role !== "admin") {
      return navItems;
    }

    return [...navItems, { to: "/admin/posts", label: "Admin", icon: Shield }];
  }, [identity?.role]);

  const displayName = identity?.displayName || identity?.email || "Traveler";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(108,43,255,0.28),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(255,79,139,0.20),_transparent_42%),linear-gradient(120deg,#f7f5ff_0%,#fdf7fb_45%,#f5f3ff_100%)]">
      <header className={getHeaderShellClasses(scrolled)}>
        <div className={getHeaderInnerClasses(scrolled)}>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileMenuOpen((current) => !current)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            <Link to="/dashboard" className="flex items-center gap-3">
              <img
                src="/logo-main.png"
                alt="Amanotes logo"
                className={cn("rounded-xl transition-all duration-300", scrolled ? "h-8 w-8" : "h-9 w-9")}
              />
              <div>
                <p className={cn("font-semibold transition-all duration-300", scrolled ? "text-xs md:text-sm" : "text-sm")}>
                  Amanotes Lijiang 2026
                </p>
                <p className={cn("text-slate-600 transition-all duration-300", scrolled ? "hidden md:block md:text-[11px]" : "text-xs")}>
                  Companion App
                </p>
              </div>
            </Link>
          </div>

          <div className="hidden items-center gap-1 lg:flex">
            {allNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => getDesktopNavLinkClasses(isActive, isActive || !scrolled)}
              >
                {({ isActive }) => (
                  <>
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span
                      className={cn(
                        "inline-grid overflow-hidden transition-all duration-300 ease-out",
                        isActive || !scrolled ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0"
                      )}
                    >
                      <span className="min-w-0 overflow-hidden">{item.label}</span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {identity && (
              <>
                <div className="hidden items-center gap-2 md:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-xs font-semibold text-slate-700 shadow-sm">
                    {displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-slate-800">{displayName}</p>
                    <p className="text-[11px] text-slate-500">{identity.role === "admin" ? "Admin" : "Traveler"}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => logout()}>
                  <LogOut className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="fixed inset-0 z-30 bg-slate-950/20 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-x-3 top-20 z-40 rounded-[1.35rem] border border-white/60 bg-white/85 p-3 shadow-[0_18px_50px_rgba(15,23,42,0.14)] backdrop-blur-xl lg:hidden">
            <div className="grid gap-2">
              {allNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                      isActive ? "bg-amanotes-gradient text-white" : "bg-white/70 text-slate-800 hover:bg-white"
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </>
      )}

      <main className="pt-24 md:pt-28">
        <Outlet />
      </main>
    </div>
  );
}
