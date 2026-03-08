import { Pin } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface PinnedAnnouncementsProps {
  posts: FeedPost[];
  loading?: boolean;
  mobile?: boolean;
}

function AnnouncementLink({ post, mobile = false }: { post: FeedPost; mobile?: boolean }) {
  return (
    <a
      href={`#post-${post.id}`}
      className={`rounded-[1.15rem] border border-white/70 bg-white/75 p-4 transition-transform hover:-translate-y-0.5 ${mobile ? "min-w-[260px] snap-start" : "block"}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
        <Pin className="h-3.5 w-3.5" />
        Pinned announcement
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-900">{post.title || "Announcement"}</p>
      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{post.content}</p>
    </a>
  );
}

export function PinnedAnnouncements({ posts, loading = false, mobile = false }: PinnedAnnouncementsProps) {
  if (mobile) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Pin className="h-4 w-4 text-amber-700" />
          <h2 className="text-lg font-semibold text-slate-900">Pinned Announcements</h2>
        </div>
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {loading &&
            Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="min-w-[260px] rounded-[1.15rem] border border-white/60 bg-white/60 p-4" />
            ))}
          {!loading && posts.map((post) => <AnnouncementLink key={post.id} post={post} mobile />)}
        </div>
      </div>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Pin className="h-5 w-5 text-amber-700" />
          Pinned Announcements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 rounded-[1.15rem] border border-white/60 bg-white/60" />
          ))}
        {!loading && posts.map((post) => <AnnouncementLink key={post.id} post={post} />)}
        {!loading && posts.length === 0 && (
          <div className="rounded-[1.15rem] border border-dashed border-slate-300 bg-white/70 px-4 py-5 text-sm text-slate-500">
            No pinned announcements yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
