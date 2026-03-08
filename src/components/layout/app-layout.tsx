import { useGetIdentity, useLogout } from "@refinedev/core";
import { CalendarClock, FileText, Home, LogOut, Menu, MessageCircleQuestion, Plane, Search, Shield, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";

import {
  getDesktopNavLinkClasses,
  getHeaderActionButtonClasses,
  getHeaderInnerClasses,
  getHeaderSearchClasses,
  getHeaderShellClasses
} from "@/components/layout/app-header-styles";
import { Button } from "@/components/ui/button";
import { getProfilePath } from "@/lib/profile-paths";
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

function HeaderAvatar({
  avatarUrl,
  name
}: {
  avatarUrl: string | null | undefined;
  name: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  if (avatarUrl && !imageFailed) {
    return (
      <img
        src={avatarUrl}
        alt={`${name} avatar`}
        referrerPolicy="no-referrer"
        className="h-9 w-9 rounded-full object-cover ring-1 ring-white/15 shadow-inner"
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-xs font-semibold text-white shadow-inner">
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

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
    <div className="trip-shell min-h-screen text-slate-100">
      <header className={getHeaderShellClasses(scrolled)}>
        <div className={getHeaderInnerClasses(scrolled)}>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-slate-300 hover:bg-white/5 hover:text-white"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileMenuOpen((current) => !current)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            <Link to="/dashboard" className="flex items-center gap-3">
              <div className={cn("flex items-center justify-center rounded-lg bg-primary text-white transition-all duration-300", scrolled ? "h-9 w-9" : "h-10 w-10")}>
                <img
                  src="/logo-main.png"
                  alt="Amanotes logo"
                  className={cn("rounded-lg object-cover transition-all duration-300", scrolled ? "h-8 w-8" : "h-9 w-9")}
                />
              </div>
              <div>
                <p className={cn("font-display font-bold tracking-tight text-white transition-all duration-300", scrolled ? "text-base" : "text-lg")}>
                  Amanotes Lijiang 2026
                </p>
                <p className={cn("font-ui text-slate-500 transition-all duration-300", scrolled ? "hidden" : "text-[10px] uppercase tracking-[0.2em]")}>
                  Companion App
                </p>
              </div>
            </Link>
          </div>

          <div className="hidden items-center gap-8 lg:flex">
            {allNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => getDesktopNavLinkClasses(isActive, isActive || !scrolled, scrolled)}
              >
                {({ isActive }) => (
                  <>
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span
                      className={cn(
                        "inline-grid overflow-hidden transition-all duration-300 ease-out",
                        scrolled && !(isActive || !scrolled) ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100"
                      )}
                    >
                      <span className="min-w-0 overflow-hidden">{item.label}</span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 xl:flex">
              <div className={cn("relative", getHeaderSearchClasses(scrolled))}>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search trip updates..."
                  className="h-9 w-full rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-4 text-xs text-slate-200 outline-none transition-all placeholder:text-slate-500 focus:border-primary/60"
                />
              </div>
              {scrolled && (
                <button type="button" className={getHeaderActionButtonClasses()} aria-label="Search">
                  <Search className="h-4 w-4" />
                </button>
              )}
            </div>

            {identity && (
              <>
                <Link to={getProfilePath(identity.id, identity.id)} className="flex items-center gap-3 transition-opacity hover:opacity-90">
                  <HeaderAvatar avatarUrl={identity.avatarUrl} name={displayName} />
                  <div className={cn("hidden transition-all duration-300", scrolled ? "xl:hidden" : "lg:block")}>
                    <p className="text-sm font-medium text-white">{displayName}</p>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{identity.role === "admin" ? "Admin" : "Traveler"}</p>
                  </div>
                </Link>
                <Button variant="ghost" size="sm" className="text-slate-300 hover:bg-white/5 hover:text-white" onClick={() => logout()}>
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
            className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="trip-glass-nav fixed inset-x-3 top-20 z-40 rounded-[1.35rem] border border-white/10 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:hidden">
            <div className="grid gap-2">
              {allNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                      isActive ? "bg-primary/15 text-primary" : "bg-white/[0.03] text-slate-200 hover:bg-white/[0.06]"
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
