import { AlertCircle, AlertTriangle, Info, Megaphone } from "lucide-react";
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

const MAX_PUBLIC_NOTICES = 1;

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
      const nowIso = new Date().toISOString();
      const { data, error } = await supabaseClient
        .from("announcements")
        .select("*")
        .eq("is_public", true)
        .lte("active_from", nowIso)
        .or("expires_at.is.null,expires_at.gt." + nowIso)
        .order("published_at", { ascending: false })
        .limit(MAX_PUBLIC_NOTICES);

      if (error) throw error;
      setAnnouncements((data ?? []) as Announcement[]);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  }

  const visibleAnnouncements = announcements.slice(0, MAX_PUBLIC_NOTICES);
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
            <button
              key={announcement.id}
              type="button"
              onClick={() => onRequireLogin?.()}
              className="flex items-start gap-5 text-left group"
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
            </button>
          );
        })}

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
