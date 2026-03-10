import { useGetIdentity, useLogout } from "@refinedev/core";
import { FileText, Home, LogOut, MapPinned, Menu, MessageCircleQuestion, Search, Shield, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { UserAvatar } from "@/components/common/user-avatar";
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

const navConfig = [
  { to: "/dashboard", labelKey: "navigation:home" as const, icon: Home },
  { to: "/journey", labelKey: "navigation:journey" as const, icon: MapPinned },
  { to: "/info", labelKey: "navigation:tripGuide" as const, icon: FileText },
  { to: "/qna", labelKey: "navigation:qna" as const, icon: MessageCircleQuestion },
];

export function AppLayout() {
  const { t } = useTranslation(["common", "navigation"]);
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();
  const scrolled = useScrolled(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const allNavItems = useMemo(() => {
    return navConfig.map((item) => ({ ...item, label: t(item.labelKey) }));
  }, [t]);

  const isAdmin = identity?.role === "admin";

  const displayName = identity?.displayName || identity?.email || t("common:app.traveler");
  const roleLabel = identity?.role === "admin" ? t("common:app.admin") : t("common:app.traveler");

  return (
    <div className="trip-shell min-h-screen text-slate-100">
      <header className={getHeaderShellClasses(scrolled)}>
        <div className={getHeaderInnerClasses(scrolled)}>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0 text-slate-300 hover:bg-white/5 hover:text-white lg:hidden"
              aria-label={mobileMenuOpen ? t("common:aria.closeNav") : t("common:aria.openNav")}
              onClick={() => setMobileMenuOpen((current) => !current)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            <Link to="/dashboard" className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-all duration-300",
                  scrolled ? "h-8 w-8 sm:h-9 sm:w-9" : "h-9 w-9 sm:h-10 sm:w-10"
                )}
              >
                <img
                  src="/logo-main.png"
                  alt="Amanotes logo"
                  className={cn(
                    "shrink-0 rounded-lg object-cover transition-all duration-300",
                    scrolled ? "h-7 w-7 sm:h-8 sm:w-8" : "h-8 w-8 sm:h-9 sm:w-9"
                  )}
                />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate whitespace-nowrap font-display font-bold tracking-tight text-white transition-all duration-300",
                    scrolled ? "text-sm sm:text-base" : "text-[15px] sm:text-lg"
                  )}
                >
                  {t("common:app.title")}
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

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isAdmin && (
              <Link
                to="/admin/overview"
                className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-400 transition-all hover:border-white/25 hover:bg-white/[0.08] hover:text-white lg:flex"
              >
                <Shield className="h-3.5 w-3.5" />
                {t("navigation:admin")}
              </Link>
            )}
            <LanguageSwitcher className="hidden sm:flex" />
            <div className="hidden items-center gap-3 xl:flex">
              <div className={cn("relative", getHeaderSearchClasses(scrolled))}>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder={t("navigation:searchPlaceholder")}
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
                <Link to={getProfilePath(identity.id, identity.id)} className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-90 sm:gap-3">
                  <UserAvatar
                    avatarUrl={identity.avatarUrl}
                    name={displayName}
                    fallbackSeed={identity.id}
                    className="h-9 w-9 rounded-full text-xs ring-white/15"
                    fallbackClassName="border border-white/15 bg-white/[0.04]"
                  />
                  <div className={cn("hidden transition-all duration-300", scrolled ? "xl:hidden" : "lg:block")}>
                    <p className="text-sm font-medium text-white">{displayName}</p>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{roleLabel}</p>
                  </div>
                </Link>
                <Button variant="ghost" size="sm" className="text-slate-300 hover:bg-white/5 hover:text-white" onClick={() => logout()}>
                  <LogOut className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">{t("navigation:logout")}</span>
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
            aria-label={t("common:aria.closeOverlay")}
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
              {isAdmin && (
                <>
                  <div className="my-1 border-t border-white/[0.06]" />
                  <Link
                    to="/admin/overview"
                    className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                  >
                    <Shield className="h-4 w-4" />
                    {t("navigation:admin")}
                  </Link>
                </>
              )}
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
