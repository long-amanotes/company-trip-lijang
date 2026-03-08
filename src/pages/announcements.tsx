import { Archive, Pin } from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";
import { PostCard } from "@/modules/posts/components/PostCard";
import { useAnnouncementArchive } from "@/modules/posts/hooks/usePosts";

export function AnnouncementsPage() {
  const archiveQuery = useAnnouncementArchive();

  return (
    <PageContainer className="space-y-6 pb-16">
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] px-6 py-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white">
            <Archive className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-white">Announcement Archive</h1>
            <p className="mt-1 text-sm text-slate-400">
              Browse every published trip update from ops, logistics, and the on-ground team.
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03]">
        {archiveQuery.isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="border-b border-white/8 px-6 py-6 last:border-b-0">
              <div className="h-4 w-36 rounded-full bg-white/[0.08]" />
              <div className="mt-4 h-4 w-full rounded-full bg-white/[0.05]" />
              <div className="mt-2 h-4 w-3/4 rounded-full bg-white/[0.05]" />
            </div>
          ))}

        {!archiveQuery.isLoading &&
          archiveQuery.data?.map((post) => <PostCard key={post.id} post={post} interactive={false} />)}

        {!archiveQuery.isLoading && (archiveQuery.data?.length ?? 0) === 0 && (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300">
              <Pin className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm text-slate-400">No published announcements yet.</p>
          </div>
        )}
      </section>
    </PageContainer>
  );
}
