import { useGetIdentity, useLogout } from "@refinedev/core";
import { ArrowLeft, LogOut, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import type { AppIdentity } from "@/types/app";

import { UserAvatar } from "@/components/common/user-avatar";
import { LanguageSwitcher } from "@/components/common/language-switcher";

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
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("backToDashboard")}</span>
          </Link>
          <div className="h-4 w-px bg-white/[0.08]" />
          <h1 className="font-display text-lg font-bold text-white">{getSectionTitle()}</h1>
          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {t("label")}
          </span>
        </div>

        <div className="hidden md:flex md:items-center md:gap-3">
          <LanguageSwitcher />
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
            <input
              type="text"
              placeholder={t("searchPlaceholder") + "..."}
              className="h-8 w-56 rounded-lg border border-white/[0.06] bg-white/[0.03] pl-9 pr-3 text-xs text-slate-300 outline-none placeholder:text-slate-600 focus:border-white/15 focus:bg-white/[0.05]"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {identity && (
            <div className="flex items-center gap-2.5">
              <UserAvatar
                avatarUrl={identity.avatarUrl}
                name={displayName}
                fallbackSeed={identity.id}
                className="h-7 w-7 ring-white/10"
              />
              <span className="hidden text-xs font-medium text-slate-400 lg:inline">{displayName}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300"
            aria-label="Logout"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
