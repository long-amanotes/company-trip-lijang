import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import { AnalyticsClearDataButton } from "@/modules/admin/analytics/components/AnalyticsClearDataButton";
import { AdminFloatingNav } from "./AdminFloatingNav";
import { AdminTopBar } from "./AdminTopBar";
import { AdminSectionHeader } from "./AdminSectionHeader";

const sectionTabConfig: Record<string, { labelKey: string; path: string }[]> = {
  analytics: [
    { labelKey: "analyticsOverview", path: "/admin/analytics/overview" },
    { labelKey: "featureInterest", path: "/admin/analytics/feature-interest" },
    { labelKey: "pathExplorer", path: "/admin/analytics/paths" },
    { labelKey: "funnels", path: "/admin/analytics/funnels" },
    { labelKey: "contentInterest", path: "/admin/analytics/content-interest" },
    { labelKey: "qnaBehavior", path: "/admin/analytics/qna-behavior" },
    { labelKey: "sessions", path: "/admin/analytics/sessions" },
    { labelKey: "sessionsV2", path: "/admin/analytics/sessions-v2" },
    { labelKey: "trackingHealth", path: "/admin/analytics/tracking-health" },
  ],
  operations: [
    { labelKey: "userTracker", path: "/admin/operations/tracker" },
    { labelKey: "allocations", path: "/admin/operations/allocations" },
    { labelKey: "livePresence", path: "/admin/operations/presence" },
  ],
  logistics: [
    { labelKey: "flights", path: "/admin/logistics/flights" },
    { labelKey: "schedule", path: "/admin/logistics/schedule" },
    { labelKey: "locations", path: "/admin/logistics/locations" },
    { labelKey: "contacts", path: "/admin/logistics/contacts" },
    { labelKey: "journeyComposer", path: "/admin/logistics/journey" },
  ],
  content: [
    { labelKey: "contentLibrary", path: "/admin/content/library" },
    { labelKey: "announcements", path: "/admin/content/announcements" },
  ],
  community: [
    { labelKey: "questions", path: "/admin/community/questions" },
    { labelKey: "polls", path: "/admin/community/polls" },
  ],
};

export function AdminLayout() {
  const { t } = useTranslation("admin");
  const { pathname } = useLocation();

  const getCurrentSection = () => {
    const segment = pathname.split("/admin/")[1]?.split("/")[0];
    return segment || "overview";
  };

  const section = getCurrentSection();
  const config = sectionTabConfig[section] || [];
  const tabs = config.map(({ labelKey, path }) => ({ label: t(labelKey), path }));

  return (
    <div className="min-h-app-screen flex flex-col bg-background text-foreground">
      <AdminTopBar />
      <AdminSectionHeader actions={section === "analytics" ? <AnalyticsClearDataButton /> : undefined} tabs={tabs} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-[calc(7rem+var(--app-safe-bottom))] lg:px-6">
        <Outlet />
      </main>
      <AdminFloatingNav />
    </div>
  );
}
