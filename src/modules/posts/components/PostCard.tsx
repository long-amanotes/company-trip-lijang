import { BellRing, Image as ImageIcon, MessageCircle, Pin, Sparkles, ThumbsUp } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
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

  if (post.postType === "system") {
    return (
      <>
        <article
          id={`post-${post.id}`}
          className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-5"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-white/[0.04] p-2 text-slate-500">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <h5 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">System Update</h5>
              <p className="mt-1 text-sm text-slate-300">{post.title || post.content}</p>
            </div>
          </div>
          <button type="button" className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary hover:underline">
            View
          </button>
        </article>
      </>
    );
  }

  if (post.postType === "announcement") {
    return (
      <>
        <article
          id={`post-${post.id}`}
          className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.06]"
        >
          {post.isPinned && (
            <div className="absolute right-0 top-0 p-4">
              <span className="inline-flex items-center gap-1 rounded bg-primary/20 px-2 py-1 text-[10px] font-bold uppercase tracking-tight text-primary">
                <Pin className="h-3 w-3" />
                Pinned
              </span>
            </div>
          )}
          <div className="p-8">
            <header className="mb-4">
              <span className="mb-2 block text-sm font-bold uppercase tracking-[0.22em] text-primary">Official Announcement</span>
              <h3 className="font-display text-3xl font-bold leading-tight text-white">{post.title || "Official Announcement"}</h3>
            </header>
            <p className="mb-6 font-ui text-sm leading-relaxed text-slate-300">{post.content}</p>
            <div className="flex items-center gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/30">
                <span className="text-[14px] font-bold text-primary">{post.author.name.slice(0, 1).toUpperCase()}</span>
              </div>
              <span className="text-xs font-bold text-slate-200">{post.author.name}</span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-500">{relativeTime}</span>
            </div>
          </div>
        </article>
      </>
    );
  }

  return (
    <>
      <article
        id={`post-${post.id}`}
        className={cn(
          "overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-sm",
          post.postType === "photo" && "p-0",
          post.postType === "normal" && "p-6"
        )}
      >
        <div className={cn("space-y-4", post.postType === "photo" ? "p-0" : "p-0")}>
          <div className="flex items-start justify-between gap-4">
            <div className={cn("flex items-start gap-3", post.postType === "photo" ? "px-6 pt-6" : "")}>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold text-white shadow-sm">
                {post.author.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-white">{post.author.name}</p>
                  {post.postType === "photo" && (
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Photo Update</p>
                  )}
                  {post.postType === "normal" && (
                    <Badge variant={badge.variant} className="gap-1 border-white/10 bg-white/[0.02] text-slate-300">
                      <badge.icon className="h-3 w-3" />
                      {badge.label}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <span className={cn("text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500", post.postType === "photo" ? "px-6 pt-6" : "")}>
              {relativeTime}
            </span>
          </div>

          {post.postType === "photo" ? (
            <>
              <div className="px-6">
                <p className="text-sm leading-relaxed text-slate-300">{post.content}</p>
              </div>
              <div className="px-1">
                <PostMediaGrid post={post} onOpen={setLightboxIndex} />
              </div>
              <div className="border-t border-white/8 px-6 py-4">
                <div className="flex items-center gap-6">
                  <button type="button" className="inline-flex items-center gap-2 text-slate-500 transition-colors hover:text-white">
                    <ThumbsUp className="h-4 w-4" />
                    <span className="text-[11px] font-bold">{post.reactionCount}</span>
                  </button>
                  <button type="button" className="inline-flex items-center gap-2 text-slate-500 transition-colors hover:text-white">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-[11px] font-bold">{post.commentCount}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {post.title && <h3 className="text-lg font-bold text-white">{post.title}</h3>}
              <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-slate-300">{post.content}</p>
            </>
          )}
          {post.postType === "normal" && (
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Sparkles className="h-3.5 w-3.5" />
              Team update
            </div>
          )}
          {post.postType === "normal" && post.media.length > 0 && (
            <div className="pt-2">
              <PostMediaGrid post={post} onOpen={setLightboxIndex} />
            </div>
          )}
          {post.postType === "normal" && (
            <div className="flex flex-wrap items-center gap-4 border-t border-white/8 pt-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" />
                {post.reactionCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                {post.commentCount}
              </span>
            </div>
          )}
        </div>
      </article>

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
