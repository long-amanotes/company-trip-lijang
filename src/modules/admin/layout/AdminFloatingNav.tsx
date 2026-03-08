import { Activity, LayoutDashboard, Users, Plane, FileText, MessageCircle, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { cn } from "@/lib/utils";

const navSectionConfig = [
  { id: "overview", labelKey: "overview", icon: LayoutDashboard, path: "/admin/overview" },
  { id: "analytics", labelKey: "analytics", icon: Activity, path: "/admin/analytics/overview" },
  { id: "operations", labelKey: "operations", icon: Users, path: "/admin/operations/tracker" },
  { id: "logistics", labelKey: "logistics", icon: Plane, path: "/admin/logistics/flights" },
  { id: "content", labelKey: "content", icon: FileText, path: "/admin/content/library" },
  { id: "community", labelKey: "community", icon: MessageCircle, path: "/admin/community/questions" },
  { id: "admins", labelKey: "admins.title", icon: Shield, path: "/admin/admins" },
];

export function AdminFloatingNav() {
  const { t } = useTranslation("admin");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navSections = navSectionConfig.map((s) => ({ ...s, label: t(s.labelKey) }));

  const getActiveSection = () => {
    if (pathname.startsWith("/admin/analytics")) return "analytics";
    if (pathname.startsWith("/admin/operations")) return "operations";
    if (pathname.startsWith("/admin/logistics")) return "logistics";
    if (pathname.startsWith("/admin/content")) return "content";
    if (pathname.startsWith("/admin/community")) return "community";
    if (pathname.startsWith("/admin/admins")) return "admins";
    return "overview";
  };

  const activeSection = getActiveSection();

  return (
    <nav className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-black/80 px-2 py-2 shadow-2xl backdrop-blur-xl">
        {navSections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => navigate(section.path)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition-all duration-200",
                isActive
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
              )}
            >
              <section.icon className="h-4 w-4" />
              <span className={cn("hidden sm:inline", isActive && "sm:inline")}>{section.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
