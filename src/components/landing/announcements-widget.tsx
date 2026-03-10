import { AlertCircle, AlertTriangle, ArrowRight, Info, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getSemanticStatusColors } from "@/lib/status-colors";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";
import { replaceEmojiShortcodes } from "@/modules/posts/lib/announcement-utils";

type Announcement = Database["public"]["Tables"]["announcements"]["Row"];
type AnnouncementSeverity = Announcement["severity"];
type AnnouncementsWidgetProps = {
  onRequireLogin?: () => void;
};

const MAX_PUBLIC_NOTICES = 5;

function getPublicAnnouncementTitle(announcement: Announcement) {
  const rawTitle = (announcement.title ?? "").replace(/\s+/g, " ").trim() || "Announcement";
  return replaceEmojiShortcodes(rawTitle);
}

const severityConfigKeys: Record<
  Exclude<AnnouncementSeverity, null>,
  {
    icon: typeof AlertCircle;
    labelKey: "urgent" | "important" | "info";
    tone: "critical" | "warning" | "info";
  }
> = {
  critical: {
    icon: AlertCircle,
    labelKey: "urgent",
    tone: "critical"
  },
  warning: {
    icon: AlertTriangle,
    labelKey: "important",
    tone: "warning"
  },
  info: {
    icon: Info,
    labelKey: "info",
    tone: "info"
  }
};

export function AnnouncementsWidget({ onRequireLogin }: AnnouncementsWidgetProps) {
  const { t } = useTranslation("announcements");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    try {
      const { data, error } = await supabaseClient
        .from("announcements")
        .select("*")
        .eq("is_public", true)
        .or("expires_at.is.null,expires_at.gt." + new Date().toISOString())
        .order("published_at", { ascending: false });

      if (error) throw error;

      const severityOrder: Record<AnnouncementSeverity, number> = { critical: 1, warning: 2, info: 3 };
      const typedData = (data ?? []) as Announcement[];
      const sortedData = typedData.sort((a, b) => {
        const aOrder = severityOrder[a.severity];
        const bOrder = severityOrder[b.severity];
        return aOrder - bOrder;
      });

      setAnnouncements(sortedData);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  }

  const visibleAnnouncements = announcements.slice(0, MAX_PUBLIC_NOTICES);
  const hiddenAnnouncementsCount = Math.max(announcements.length - MAX_PUBLIC_NOTICES, 0);
  const fallbackConfig = severityConfigKeys.info;

  return (
    <div className="glass-dark-panel p-8 rounded-xl flex flex-col gap-8">
      <div className="flex items-center gap-3 mb-2">
        <Megaphone className="text-primary" size={28} />
        <h3 className="font-ui font-bold text-xl tracking-tight text-white">
          {t("importantNotices")}
        </h3>
      </div>

      <div className="flex flex-col gap-8">
        {visibleAnnouncements.map((announcement) => {
          const config =
            announcement.severity && announcement.severity in severityConfigKeys
              ? severityConfigKeys[announcement.severity as Exclude<AnnouncementSeverity, null>]
              : fallbackConfig;
          const Icon = config.icon;
          const colors = getSemanticStatusColors(config.tone);

          return (
            <div
              key={announcement.id}
              className="flex items-start gap-5 group cursor-pointer"
            >
              <div
                className={cn(
                  "glass-dark flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border transition-all duration-300",
                  colors.border,
                  colors.bg
                )}
              >
                <Icon className={cn(colors.text, "transition-transform group-hover:scale-110")} size={24} />
              </div>
              <div className="flex-grow">
                <div className="flex items-start gap-2 mb-1">
                  <p className="text-[15px] font-bold text-white group-hover:text-primary transition-colors flex-grow">
                    {getPublicAnnouncementTitle(announcement)}
                  </p>
                  <Badge
                    variant="outline"
                    className={cn("border text-[10px]", colors.text, colors.border)}
                  >
                    {t(`severity.${config.labelKey}`)}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-slate-500">
                  {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(announcement.published_at))}
                </p>
              </div>
            </div>
          );
        })}

        {hiddenAnnouncementsCount > 0 && (
          <div className="border-t border-white/8 pt-2">
            <button
              type="button"
              onClick={() => onRequireLogin?.()}
              className="group inline-flex w-full items-center justify-between gap-3 rounded-full bg-white px-4 py-3 text-left font-ui text-[11px] font-black uppercase tracking-[0.18em] text-slate-950 shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span className="truncate">
                {t("viewAll")} ({hiddenAnnouncementsCount})
              </span>
              <ArrowRight
                size={16}
                className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>
          </div>
        )}

        {announcements.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Megaphone
              className="text-white/30"
              size={48}
              strokeWidth={1.25}
              aria-hidden
            />
            <p className="text-sm text-slate-400 max-w-[220px]">
              {t("noAnnouncements")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
