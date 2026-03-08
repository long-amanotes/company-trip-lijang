import { BellRing, Image as ImageIcon, MessageCircle, Pin, Sparkles, ThumbsUp } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { PostLightbox } from "@/modules/posts/components/PostLightbox";
import type { FeedPost } from "@/modules/posts/types/post.types";

function formatRelativeTime(value: string | null, fallbackValue: string) {
  const timestamp = value ?? fallbackValue;
  const date = new Date(timestamp);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function getPostBadge(post: FeedPost) {
  switch (post.postType) {
    case "announcement":
      return { label: "Announcement", variant: "default" as const, icon: Pin };
    case "photo":
      return { label: "Photo", variant: "secondary" as const, icon: ImageIcon };
    case "system":
      return { label: "System", variant: "outline" as const, icon: BellRing };
    default:
      return { label: "Update", variant: "outline" as const, icon: Sparkles };
  }
}

function PostMediaGrid({ post, onOpen }: { post: FeedPost; onOpen: (index: number) => void }) {
  if (post.media.length === 0) {
    return null;
  }

  if (post.media.length === 1) {
    return (
      <button type="button" className="overflow-hidden rounded-[1.15rem]" onClick={() => onOpen(0)}>
        <img src={post.media[0].media_url} alt="" className="h-72 w-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
      </button>
    );
  }

  const previewMedia = post.media.slice(0, 4);

  return (
    <div className="grid grid-cols-2 gap-2">
      {previewMedia.map((item, index) => (
        <button
          key={item.id}
          type="button"
          className="relative overflow-hidden rounded-[1rem]"
          onClick={() => onOpen(index)}
        >
          <img src={item.media_url} alt="" className="h-32 w-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
          {index === previewMedia.length - 1 && post.media.length > previewMedia.length && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45 text-xl font-semibold text-white">
              +{post.media.length - previewMedia.length}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

export function PostCard({ post }: { post: FeedPost }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const badge = getPostBadge(post);
  const relativeTime = useMemo(() => formatRelativeTime(post.publishedAt, post.createdAt), [post.createdAt, post.publishedAt]);

  return (
    <>
      <Card
        id={`post-${post.id}`}
        className={cn(
          "glass-card overflow-hidden border-0",
          post.postType === "announcement" && "ring-1 ring-amber-200/80",
          post.postType === "system" && "bg-white/60"
        )}
      >
        <CardContent className={cn("space-y-4 p-5", post.postType === "system" && "space-y-3 p-4")}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-sm font-semibold text-slate-700 shadow-sm">
                {post.author.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">{post.author.name}</p>
                  <Badge variant={badge.variant} className="gap-1">
                    <badge.icon className="h-3 w-3" />
                    {badge.label}
                  </Badge>
                  {post.isPinned && (
                    <Badge variant="outline" className="gap-1">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500">{relativeTime}</p>
              </div>
            </div>
          </div>

          {post.title && <h3 className="text-xl font-semibold text-slate-950">{post.title}</h3>}
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.content}</p>

          <PostMediaGrid post={post} onOpen={setLightboxIndex} />

          <div className="flex flex-wrap items-center gap-4 border-t border-white/60 pt-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" />
              {post.reactionCount} reactions
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {post.commentCount} comments
            </span>
            {post.media.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <ImageIcon className="h-3.5 w-3.5" />
                {post.media.length} image{post.media.length > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <PostLightbox
        images={post.media}
        currentIndex={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
