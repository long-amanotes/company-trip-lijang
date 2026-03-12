import { Pin } from "lucide-react";
import { Link } from "react-router";

import { trackAnnouncementOpened } from "@/analytics/analytics-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPostPath } from "@/lib/post-paths";
import { replaceEmojiShortcodes } from "@/modules/posts/lib/announcement-utils";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface PinnedAnnouncementsProps {
  posts: FeedPost[];
  loading?: boolean;
  mobile?: boolean;
}

function formatAnnouncementDate(value: string | null, fallbackValue: string) {
  const date = new Date(value ?? fallbackValue);
  const today = new Date();
  const isSameDay = date.toDateString() === today.toDateString();

  if (isSameDay) {
    return "Today";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric"
  }).format(date);
}

function getPinnedAnnouncementTitle(post: FeedPost) {
  const rawTitle = post.title?.replace(/\s+/g, " ").trim() || "Announcement";
  return replaceEmojiShortcodes(rawTitle);
}

function AnnouncementLink({ post, mobile = false }: { post: FeedPost; mobile?: boolean }) {
  return (
    <div className={`rounded-xl p-4 transition-all hover:bg-card/80 ${mobile ? "min-w-[260px] snap-start border border-border/60 bg-card/70" : "block"}`}>
      <div className="flex items-center gap-2 typography-label font-bold uppercase tracking-[0.16em] text-primary">
        <Pin className="h-3.5 w-3.5" />
        {formatAnnouncementDate(post.publishedAt, post.createdAt)}
      </div>
      <Link
        to={getPostPath(post.id)}
        className="mt-3 block text-sm font-semibold leading-6 text-foreground transition-colors hover:text-primary"
        onClick={() => {
          void trackAnnouncementOpened(post.id, mobile ? "pinned_mobile" : "pinned_desktop");
        }}
      >
        <span className="line-clamp-3">{getPinnedAnnouncementTitle(post)}</span>
      </Link>
      <Link
        to={getPostPath(post.id)}
        className="mt-3 inline-flex text-xs font-semibold text-primary transition-colors hover:text-foreground"
        onClick={() => {
          void trackAnnouncementOpened(post.id, mobile ? "pinned_mobile" : "pinned_desktop");
        }}
      >
        Open announcement
      </Link>
    </div>
  );
}

export function PinnedAnnouncements({ posts, loading = false, mobile = false }: PinnedAnnouncementsProps) {
  if (mobile) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Pin className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Pinned Updates</h2>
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

  return (
    <Card className="border border-border bg-card/70 shadow-sm">
      <CardHeader className="border-b border-border/40 pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Pin className="h-5 w-5 text-primary" />
          <span className="typography-metadata font-bold uppercase tracking-[0.22em] text-muted-foreground">Pinned Updates</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2">
        {loading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="mb-2 h-20 rounded-xl border border-border/60 bg-card/70" />
          ))}
        {!loading &&
          posts.map((post, index) => (
            <div key={post.id} className={index < posts.length - 1 ? "border-b border-border/40" : ""}>
              <AnnouncementLink post={post} />
            </div>
          ))}
        {!loading && posts.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card/70 px-4 py-5 text-sm text-muted-foreground">
            No pinned announcements yet.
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
              View All Archive
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
