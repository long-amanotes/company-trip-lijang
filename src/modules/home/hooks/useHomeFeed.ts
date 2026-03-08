import { usePinnedAnnouncements, usePostsFeed } from "@/modules/posts/hooks/usePosts";

export function useHomeFeed() {
  const feedQuery = usePostsFeed();
  const pinnedQuery = usePinnedAnnouncements();

  return {
    feedQuery,
    pinnedQuery,
    isLoading: feedQuery.isLoading || pinnedQuery.isLoading
  };
}
