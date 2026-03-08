import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PostCard } from "@/modules/posts/components/PostCard";
import { PostComposer } from "@/modules/posts/components/PostComposer";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface HomeFeedProps {
  posts: FeedPost[];
  loading?: boolean;
  error?: string | null;
}

export function HomeFeed({ posts, loading = false, error = null }: HomeFeedProps) {
  const { t } = useTranslation("errors");
  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_45%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))] backdrop-blur-md">
      <PostComposer />

      <div className="border-t border-white/8">
        {loading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex gap-4 border-b border-white/8 px-5 py-5 md:px-6">
              <div className="h-10 w-10 shrink-0 rounded-full bg-white/[0.08]" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="h-4 w-40 rounded-full bg-white/[0.08]" />
                <div className="h-4 w-full rounded-full bg-white/[0.05]" />
                <div className="h-4 w-4/5 rounded-full bg-white/[0.05]" />
                <div className="flex gap-3 pt-2">
                  <div className="h-8 w-8 rounded-full bg-white/[0.05]" />
                  <div className="h-8 w-8 rounded-full bg-white/[0.05]" />
                  <div className="h-8 w-8 rounded-full bg-white/[0.05]" />
                </div>
              </div>
            </div>
          ))}

        {error && (
          <div className="px-5 py-5 md:px-6">
            <div className="rounded-[1.5rem] border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4" />
                Feed unavailable
              </div>
              <p className="mt-2">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="px-5 py-8 text-sm text-slate-400 md:px-6">
            {t("noPostsYet")}
          </div>
        )}

        {!loading && !error && posts.map((post) => <PostCard key={post.id} post={post} />)}
      </div>
    </div>
  );
}
