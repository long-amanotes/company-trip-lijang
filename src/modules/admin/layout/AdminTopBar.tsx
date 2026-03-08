import { useGetIdentity, useLogout } from "@refinedev/core";
import { LogOut, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { cn } from "@/lib/utils";
import type { AppIdentity } from "@/types/app";

import { LanguageSwitcher } from "@/components/common/language-switcher";

const sectionKeys: Record<string, string> = {
  overview: "overview",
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
              {identity.avatarUrl ? (
                <img
                  src={identity.avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-white/10"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] text-[10px] font-semibold text-white">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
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
