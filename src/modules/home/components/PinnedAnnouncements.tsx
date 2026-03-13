import { Pin } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import { trackAnnouncementOpened } from "@/analytics/analytics-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getPostPath } from "@/lib/post-paths";
import { cn } from "@/lib/utils";
import { replaceEmojiShortcodes } from "@/modules/posts/lib/announcement-utils";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface PinnedAnnouncementsProps {
  posts: FeedPost[];
  loading?: boolean;
  mobile?: boolean;
  sidebar?: boolean;
}

function formatAnnouncementDate(value: string | null, fallbackValue: string, todayLabel: string) {
  const date = new Date(value ?? fallbackValue);
  const today = new Date();
  const isSameDay = date.toDateString() === today.toDateString();

  if (isSameDay) {
    return todayLabel;
  }

  return formatDate(date, {
    month: "short",
    day: "numeric"
  });
}

function getPinnedAnnouncementTitle(post: FeedPost) {
  const rawTitle = post.title?.replace(/\s+/g, " ").trim() || "Announcement";
  return replaceEmojiShortcodes(rawTitle);
}

function AnnouncementLink({
  post,
  mobile = false,
  sidebar = false
}: {
  post: FeedPost;
  mobile?: boolean;
  sidebar?: boolean;
}) {
  const { t } = useTranslation("dashboard");

  return (
    <div
      className={cn(
        "transition-all hover:bg-card/80",
        mobile
          ? "min-w-[260px] snap-start rounded-xl border border-border/60 bg-card/70 p-4"
          : sidebar
            ? "rounded-lg p-3"
            : "rounded-xl p-4"
      )}
    >
      <div className="flex items-center gap-2 typography-label font-bold uppercase tracking-[0.16em] text-primary">
        <Pin className="h-3.5 w-3.5" />
        {formatAnnouncementDate(post.publishedAt, post.createdAt, t("community.pinned.today"))}
      </div>
      <Link
        to={getPostPath(post.id)}
        className={cn(
          "mt-3 block text-sm font-semibold text-foreground transition-colors hover:text-primary",
          sidebar ? "leading-5" : "leading-6"
        )}
        onClick={() => {
          void trackAnnouncementOpened(post.id, mobile ? "pinned_mobile" : "pinned_desktop");
        }}
      >
        <span className={cn(sidebar ? "line-clamp-2" : "line-clamp-3")}>{getPinnedAnnouncementTitle(post)}</span>
      </Link>
      <Link
        to={getPostPath(post.id)}
        className="mt-2 inline-flex text-xs font-semibold text-primary transition-colors hover:text-foreground"
        onClick={() => {
          void trackAnnouncementOpened(post.id, mobile ? "pinned_mobile" : "pinned_desktop");
        }}
      >
        {t("community.pinned.openCta")}
      </Link>
    </div>
  );
}

export function PinnedAnnouncements({
  posts,
  loading = false,
  mobile = false,
  sidebar = false
}: PinnedAnnouncementsProps) {
  const { t } = useTranslation("dashboard");

  if (mobile) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Pin className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">{t("community.pinned.componentTitle")}</h2>
        </div>
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {loading &&
            Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="min-w-[260px] rounded-xl border border-border/60 bg-card/70 p-4" />
            ))}
          {!loading && posts.map((post) => <AnnouncementLink key={post.id} post={post} mobile />)}
        </div>
      </div>
    );
  }

  const visiblePosts = sidebar ? posts.slice(0, 3) : posts;
  const hiddenCount = Math.max(0, posts.length - visiblePosts.length);

  return (
      <Card className="border border-border bg-card/70 shadow-sm">
      <CardHeader className={cn("border-b border-border/40", sidebar ? "px-4 pb-3 pt-4" : "pb-4")}>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Pin className="h-5 w-5 text-primary" />
          <span className="typography-metadata font-bold uppercase tracking-[0.22em] text-muted-foreground">
            {t("community.pinned.componentTitle")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className={cn(sidebar ? "p-1.5" : "p-2")}>
        {loading &&
          Array.from({ length: sidebar ? 2 : 3 }).map((_, index) => (
            <div key={index} className={cn("mb-2 rounded-xl border border-border/60 bg-card/70", sidebar ? "h-16" : "h-20")} />
          ))}
        {!loading &&
          visiblePosts.map((post, index) => (
            <div key={post.id} className={index < visiblePosts.length - 1 ? "border-b border-border/40" : ""}>
              <AnnouncementLink post={post} sidebar={sidebar} />
            </div>
          ))}
        {!loading && posts.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card/70 px-4 py-5 text-sm text-muted-foreground">
            {t("community.pinned.empty")}
          </div>
        )}
        {!loading && hiddenCount > 0 && (
          <div className="border-t border-border/40 px-3 py-2 text-xs font-medium text-muted-foreground">
            {t("community.pinned.moreCount", { count: hiddenCount })}
          </div>
        )}
        {!loading && posts.length > 0 && (
          <div className="border-t border-border/40 p-3">
            <Link
              to="/announcements"
              className="inline-flex w-full items-center justify-center rounded-lg bg-card/70 px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => {
                void trackAnnouncementOpened("archive", "pinned_archive_cta");
              }}
            >
              {t("community.pinned.archiveCta")}
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
