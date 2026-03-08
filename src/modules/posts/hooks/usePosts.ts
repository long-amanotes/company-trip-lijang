import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deletePost,
  fetchAdminPosts,
  fetchPinnedAnnouncements,
  fetchPostComments,
  fetchPostReactions,
  fetchPostsFeed,
  removePostMedia,
  savePost,
  updatePostMediaSortOrder,
  uploadPostMedia
} from "@/modules/posts/lib/postApi";
import type { PostFormValues } from "@/modules/posts/types/post.types";

export const postKeys = {
  feed: ["posts", "feed"] as const,
  pinned: ["posts", "pinned-announcements"] as const,
  comments: (postId: string) => ["posts", postId, "comments"] as const,
  reactions: (postId: string) => ["posts", postId, "reactions"] as const,
  admin: ["posts", "admin"] as const
};

export function usePostsFeed() {
  return useQuery({
    queryKey: postKeys.feed,
    queryFn: fetchPostsFeed
  });
}

export function usePinnedAnnouncements() {
  return useQuery({
    queryKey: postKeys.pinned,
    queryFn: fetchPinnedAnnouncements
  });
}

export function usePostComments(postId: string) {
  return useQuery({
    queryKey: postKeys.comments(postId),
    queryFn: () => fetchPostComments(postId),
    enabled: !!postId
  });
}

export function usePostReactions(postId: string) {
  return useQuery({
    queryKey: postKeys.reactions(postId),
    queryFn: () => fetchPostReactions(postId),
    enabled: !!postId
  });
}

export function useAdminPosts() {
  return useQuery({
    queryKey: postKeys.admin,
    queryFn: fetchAdminPosts
  });
}

export function useAdminPostMutations() {
  const queryClient = useQueryClient();

  const invalidatePosts = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: postKeys.feed }),
      queryClient.invalidateQueries({ queryKey: postKeys.pinned }),
      queryClient.invalidateQueries({ queryKey: postKeys.admin })
    ]);
  };

  const savePostMutation = useMutation({
    mutationFn: (values: PostFormValues) => savePost(values),
    onSuccess: invalidatePosts
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: invalidatePosts
  });

  const uploadMediaMutation = useMutation({
    mutationFn: ({ postId, files }: { postId: string; files: File[] }) => uploadPostMedia(postId, files),
    onSuccess: invalidatePosts
  });

  const removeMediaMutation = useMutation({
    mutationFn: ({ mediaId, mediaUrl }: { mediaId: string; mediaUrl: string }) => removePostMedia(mediaId, mediaUrl),
    onSuccess: invalidatePosts
  });

  const reorderMediaMutation = useMutation({
    mutationFn: ({ mediaId, sortOrder }: { mediaId: string; sortOrder: number }) => updatePostMediaSortOrder(mediaId, sortOrder),
    onSuccess: invalidatePosts
  });

  return {
    savePostMutation,
    deletePostMutation,
    uploadMediaMutation,
    removeMediaMutation,
    reorderMediaMutation
  };
}
