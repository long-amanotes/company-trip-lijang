import { AlertCircle, AlertTriangle, Info, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type Announcement = Database["public"]["Tables"]["announcements"]["Row"];
type AnnouncementSeverity = Announcement["severity"];

const severityConfig: Record<
  AnnouncementSeverity,
  {
    icon: typeof AlertCircle;
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
  }
> = {
  critical: {
    icon: AlertCircle,
    label: "Urgent",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/20"
  },
  warning: {
    icon: AlertTriangle,
    label: "Important",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20"
  },
  info: {
    icon: Info,
    label: "Info",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20"
  }
};

export function AnnouncementsWidget() {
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
        .eq("is_pinned", true)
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

  return (
    <div className="glass-dark-panel p-8 rounded-xl flex flex-col gap-8">
      <div className="flex items-center gap-3 mb-2">
        <Megaphone className="text-primary" size={28} />
        <h3 className="font-ui font-bold text-xl tracking-tight text-white">
          Important Notices
        </h3>
      </div>

      <div className="flex flex-col gap-8">
        {announcements.map((announcement) => {
          const config = severityConfig[announcement.severity];
          const Icon = config.icon;

          return (
            <div
              key={announcement.id}
              className="flex items-start gap-5 group cursor-pointer"
            >
              <div
                className={`flex-shrink-0 w-12 h-12 flex items-center justify-center glass-dark rounded-lg border ${config.borderColor} group-hover:${config.bgColor} transition-all duration-300`}
              >
                <Icon className={`${config.color} group-hover:scale-110 transition-transform`} size={24} />
              </div>
              <div className="flex-grow">
                <div className="flex items-start gap-2 mb-1">
                  <p className="text-[15px] font-bold text-white group-hover:text-primary transition-colors flex-grow">
                    {announcement.title}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${config.color} ${config.borderColor} border`}
                  >
                    {config.label}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {announcement.content}
                </p>
              </div>
            </div>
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
              No announcements at this time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
