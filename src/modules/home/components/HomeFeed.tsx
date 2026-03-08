import { AlertTriangle } from "lucide-react";

import { PostCard } from "@/modules/posts/components/PostCard";
import { PostComposer } from "@/modules/posts/components/PostComposer";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface HomeFeedProps {
  posts: FeedPost[];
  loading?: boolean;
  error?: string | null;
}

export function HomeFeed({ posts, loading = false, error = null }: HomeFeedProps) {
  return (
    <div className="space-y-4">
      <PostComposer />

      {loading &&
        Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="glass-card h-56 rounded-2xl border-0 bg-white/60" />
        ))}

      {error && (
        <div className="glass-card rounded-2xl border-0 bg-rose-50/80 p-5 text-sm text-rose-700">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4" />
            Feed unavailable
          </div>
          <p className="mt-2">{error}</p>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="glass-card rounded-2xl border-0 bg-white/70 p-5 text-sm text-slate-500">
          No posts yet. Admin updates and trip moments will appear here.
        </div>
      )}

      {!loading && !error && posts.map((post) => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
