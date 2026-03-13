import { useGetIdentity, useLogout } from "@refinedev/core";
import { ArrowLeft, LogOut, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import type { AppIdentity } from "@/types/app";

import { UserAvatar } from "@/components/common/user-avatar";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const sectionKeys: Record<string, string> = {
  overview: "overview",
  analytics: "analytics",
  operations: "operations",
  logistics: "logistics",
  content: "content",
  community: "community",
  posts: "posts",
};

export function AdminTopBar() {
  const { t } = useTranslation("admin");
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();

  const getSectionTitle = () => {
    const segment = pathname.split("/admin/")[1]?.split("/")[0] || "overview";
    const key = sectionKeys[segment];
    return key ? t(key) : t("label");
  };

  const displayName = identity?.displayName || identity?.email || t("label");

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/92 backdrop-blur-md sm:backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/dashboard"
            className="flex h-11 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:h-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("backToDashboard")}</span>
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="truncate font-display text-base font-bold text-foreground sm:text-lg">{getSectionTitle()}</h1>
          <span className="hidden rounded-md bg-card/70 px-2 py-0.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground sm:inline-flex">
            {t("label")}
          </span>
        </div>

        <div className="hidden md:flex md:items-center md:gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={t("searchPlaceholder") + "..."}
              className="h-8 w-56 rounded-lg border border-input bg-card/70 pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/40 focus:bg-card"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle className="md:hidden" />
          {identity && (
            <div className="flex items-center gap-2.5">
              <UserAvatar
                avatarUrl={identity.avatarUrl}
                name={displayName}
                fallbackSeed={identity.id}
                className="h-7 w-7"
              />
              <span className="hidden text-xs font-medium text-muted-foreground lg:inline">{displayName}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="rounded-lg p-2.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Logout"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
