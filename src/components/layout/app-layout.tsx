import { useGetIdentity, useLogout } from "@refinedev/core";
import { CloudSun, FileText, Home, LogOut, MapPinned, Menu, MessageCircleQuestion, Search, Shield, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router";

import { UserAvatar } from "@/components/common/user-avatar";
import {
  getDesktopNavLinkClasses,
  getHeaderActionButtonClasses,
  getHeaderInnerClasses,
  getHeaderSearchClasses,
  getHeaderShellClasses
} from "@/components/layout/app-header-styles";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { getProfilePath } from "@/lib/profile-paths";
import { cn } from "@/lib/utils";
import { useScrolled } from "@/shared/hooks/use-scrolled";
import type { AppIdentity } from "@/types/app";

const navConfig = [
  { to: "/dashboard", labelKey: "navigation:home" as const, icon: Home },
  { to: "/weather", labelKey: "navigation:weather" as const, icon: CloudSun },
  { to: "/journey", labelKey: "navigation:journey" as const, icon: MapPinned },
  { to: "/info", labelKey: "navigation:tripGuide" as const, icon: FileText },
  { to: "/qna", labelKey: "navigation:qna" as const, icon: MessageCircleQuestion },
];

export function AppLayout() {
  const { t, i18n } = useTranslation(["common", "navigation"]);
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();
  const scrolled = useScrolled(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("i18nextLng")?.split("-")[0];
    if (!storedLanguage || !["vi", "en"].includes(storedLanguage)) {
      void i18n.changeLanguage("vi");
    }
  }, [i18n]);

  const allNavItems = useMemo(() => {
    return navConfig.map((item) => ({ ...item, label: t(item.labelKey) }));
  }, [t]);

  const isAdmin = identity?.role === "admin";

  const displayName = identity?.displayName || identity?.email || t("common:app.traveler");
  const roleLabel = identity?.role === "admin" ? t("common:app.admin") : t("common:app.traveler");

  return (
    <div className="min-h-app-screen bg-background text-foreground transition-colors">
      <header className={getHeaderShellClasses(scrolled)}>
        <div className={getHeaderInnerClasses(scrolled)}>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-11 w-11 shrink-0 lg:hidden"
              aria-label={mobileMenuOpen ? t("common:aria.closeNav") : t("common:aria.openNav")}
              onClick={() => setMobileMenuOpen((current) => !current)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            <Link to="/dashboard" className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div
                className={cn(
                  "flex shrink-0 items-center justify-center transition-all duration-300",
                  scrolled ? "h-8 w-8 sm:h-9 sm:w-9" : "h-9 w-9 sm:h-10 sm:w-10"
                )}
              >
                <img
                  src="/logo-main.png"
                  alt="Amanotes logo"
                  className={cn(
                    "shrink-0 rounded-lg object-cover transition-all duration-300",
                    scrolled ? "h-8 w-8 sm:h-9 sm:w-9" : "h-9 w-9 sm:h-10 sm:w-10"
                  )}
                />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate whitespace-nowrap font-display font-bold tracking-tight text-foreground transition-all duration-300",
                    scrolled ? "text-sm sm:text-base" : "text-base sm:text-lg"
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
                className="hidden items-center gap-1.5 rounded-lg border border-border bg-card/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground transition-all hover:bg-accent hover:text-foreground lg:flex"
              >
                <Shield className="h-3.5 w-3.5" />
                {t("navigation:admin")}
              </Link>
            )}
            <ThemeToggle className="hidden sm:inline-flex" />
            <div className="hidden items-center gap-3 xl:flex">
              <div className={cn("relative", getHeaderSearchClasses(scrolled))}>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t("navigation:searchPlaceholder")}
                  className="h-9 w-full rounded-full border border-input bg-card/65 pl-9 pr-4 text-xs text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/60"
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
                    className="h-9 w-9 rounded-full text-xs"
                    fallbackClassName="border border-border bg-card/70"
                  />
                  <div className={cn("hidden transition-all duration-300", scrolled ? "xl:hidden" : "lg:block")}>
                    <p className="text-sm font-medium text-foreground">{displayName}</p>
                    <p className="typography-metadata uppercase tracking-[0.18em] text-muted-foreground">{roleLabel}</p>
                  </div>
                </Link>
                <Button variant="ghost" size="sm" className="h-11 min-w-11 px-3 sm:h-9 sm:min-w-9 sm:px-2" onClick={() => logout()}>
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
            className="fixed inset-0 z-30 bg-background/60 backdrop-blur-0 sm:backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-x-3 top-20 z-40 rounded-[1.35rem] border border-border bg-[var(--nav-surface)] p-3 shadow-[var(--surface-shadow)] backdrop-blur-md sm:backdrop-blur-xl lg:hidden">
            <div className="grid gap-2">
              {allNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                      isActive ? "bg-primary/12 text-primary" : "bg-card/70 text-foreground hover:bg-accent"
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
              {isAdmin && (
                <>
                  <div className="my-1 border-t border-border/70" />
                  <Link
                    to="/admin/overview"
                    className="inline-flex items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <Shield className="h-4 w-4" />
                    {t("navigation:admin")}
                  </Link>
                </>
              )}
              <div className="flex justify-end pt-1 sm:hidden">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </>
      )}

      <main className="px-safe pt-[calc(var(--app-safe-top)+6rem)] md:pt-[calc(var(--app-safe-top)+7rem)]">
        <Outlet />
      </main>
    </div>
  );
}
