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
    <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-card/75 backdrop-blur-md">
      <PostComposer />

      <div className="border-t border-border/60">
        {loading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex gap-4 border-b border-border/60 px-5 py-5 md:px-6">
              <div className="h-10 w-10 shrink-0 rounded-full bg-accent/80" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="h-4 w-40 rounded-full bg-accent/80" />
                <div className="h-4 w-full rounded-full bg-accent/60" />
                <div className="h-4 w-4/5 rounded-full bg-accent/60" />
                <div className="flex gap-3 pt-2">
                  <div className="h-8 w-8 rounded-full bg-accent/60" />
                  <div className="h-8 w-8 rounded-full bg-accent/60" />
                  <div className="h-8 w-8 rounded-full bg-accent/60" />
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
          <div className="px-5 py-8 text-sm text-muted-foreground md:px-6">
            {t("noPostsYet")}
          </div>
        )}

        {!loading && !error && posts.map((post) => <PostCard key={post.id} post={post} />)}
      </div>
    </div>
  );
}
