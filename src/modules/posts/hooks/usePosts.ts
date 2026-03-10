import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchAnnouncementArchive,
  createFeedPost,
  createPostComment,
  deletePost,
  fetchAdminPosts,
  fetchPinnedAnnouncements,
  fetchAnnouncementTeams,
  fetchPostById,
  fetchPostComments,
  fetchPostReactions,
  fetchPostsFeed,
  removePostMedia,
  savePost,
  togglePostLike,
  updatePostMediaSortOrder,
  uploadPostMedia
} from "@/modules/posts/lib/postApi";
import type { PostFormValues } from "@/modules/posts/types/post.types";

export const postKeys = {
  feed: ["posts", "feed"] as const,
  pinned: ["posts", "pinned-announcements"] as const,
  archive: ["posts", "announcement-archive"] as const,
  detail: (postId: string) => ["posts", postId] as const,
  comments: (postId: string) => ["posts", postId, "comments"] as const,
  reactions: (postId: string) => ["posts", postId, "reactions"] as const,
  admin: ["posts", "admin"] as const,
  teams: ["posts", "announcement-teams"] as const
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

export function useAnnouncementArchive() {
  return useQuery({
    queryKey: postKeys.archive,
    queryFn: fetchAnnouncementArchive
  });
}

export function usePostDetail(postId: string) {
  return useQuery({
    queryKey: postKeys.detail(postId),
    queryFn: () => fetchPostById(postId),
    enabled: !!postId
  });
}

export function usePostComments(postId: string, enabled = true) {
  return useQuery({
    queryKey: postKeys.comments(postId),
    queryFn: () => fetchPostComments(postId),
    enabled: !!postId && enabled
  });
}

export function usePostReactions(postId: string, enabled = true) {
  return useQuery({
    queryKey: postKeys.reactions(postId),
    queryFn: () => fetchPostReactions(postId),
    enabled: !!postId && enabled
  });
}

export function useAdminPosts() {
  return useQuery({
    queryKey: postKeys.admin,
    queryFn: fetchAdminPosts
  });
}

export function useAnnouncementTeams() {
  return useQuery({
    queryKey: postKeys.teams,
    queryFn: fetchAnnouncementTeams
  });
}

function useInvalidatePostQueries() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: postKeys.feed }),
      queryClient.invalidateQueries({ queryKey: postKeys.pinned }),
      queryClient.invalidateQueries({ queryKey: postKeys.archive }),
      queryClient.invalidateQueries({ queryKey: postKeys.admin }),
      queryClient.invalidateQueries({ queryKey: postKeys.teams })
    ]);
  };
}

export function usePostFeedMutations() {
  const queryClient = useQueryClient();
  const invalidatePosts = useInvalidatePostQueries();

  const createFeedPostMutation = useMutation({
    mutationFn: createFeedPost,
    onSuccess: invalidatePosts
  });

  const createCommentMutation = useMutation({
    mutationFn: createPostComment,
    onSuccess: async (_, variables) => {
      await Promise.all([
        invalidatePosts(),
        queryClient.invalidateQueries({ queryKey: postKeys.detail(variables.postId) }),
        queryClient.invalidateQueries({ queryKey: postKeys.comments(variables.postId) })
      ]);
    }
  });

  const toggleLikeMutation = useMutation({
    mutationFn: togglePostLike,
    onSuccess: async (_, variables) => {
      await Promise.all([
        invalidatePosts(),
        queryClient.invalidateQueries({ queryKey: postKeys.detail(variables.postId) }),
        queryClient.invalidateQueries({ queryKey: postKeys.reactions(variables.postId) })
      ]);
    }
  });

  return {
    createFeedPostMutation,
    createCommentMutation,
    toggleLikeMutation
  };
}

export function useAdminPostMutations() {
  const invalidatePosts = useInvalidatePostQueries();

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
