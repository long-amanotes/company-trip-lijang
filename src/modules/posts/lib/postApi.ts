import { supabaseClient } from "@/utility/supabase-client";
import type { PostCommentItem, PostFormValues } from "@/modules/posts/types/post.types";
import { mapPostRecord, sortFeedPosts, sortPinnedAnnouncements } from "@/modules/posts/lib/postMappers";

const POST_SELECT = `
  id,
  author_id,
  post_type,
  title,
  content,
  visibility,
  is_pinned,
  pin_priority,
  status,
  published_at,
  created_at,
  updated_at,
  legacy_announcement_id,
  profiles!posts_author_id_fkey (
    id,
    display_name,
    avatar_url
  ),
  post_media (
    id,
    post_id,
    media_type,
    media_url,
    thumbnail_url,
    sort_order,
    created_at
  ),
  post_comments(count),
  post_reactions(count)
`;

function toStoragePath(mediaUrl: string) {
  const marker = "/post-media/";
  const pathname = new URL(mediaUrl).pathname;
  const markerIndex = pathname.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  return decodeURIComponent(pathname.slice(markerIndex + marker.length));
}

export function sanitizePostInput(values: PostFormValues) {
  const content = values.content.trim();
  if (!content) {
    throw new Error("Content is required.");
  }

  const postType = values.postType;
  const isPinned = postType === "announcement" ? values.isPinned : false;
  const pinPriority = postType === "announcement" && isPinned ? values.pinPriority : 0;
  const publishedAt = values.status === "published" ? values.publishedAt || new Date().toISOString() : values.publishedAt || null;

  return {
    post_type: postType,
    title: values.title.trim() || null,
    content,
    visibility: values.visibility,
    is_pinned: isPinned,
    pin_priority: pinPriority,
    status: values.status,
    published_at: publishedAt
  };
}

export async function fetchPostsFeed() {
  const { data, error } = await supabaseClient
    .from("posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return sortFeedPosts((data ?? []).map(mapPostRecord));
}

export async function fetchPinnedAnnouncements() {
  const { data, error } = await supabaseClient
    .from("posts")
    .select(POST_SELECT)
    .eq("post_type", "announcement")
    .eq("status", "published")
    .eq("is_pinned", true)
    .order("pin_priority", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(3);

  if (error) {
    throw error;
  }

  return sortPinnedAnnouncements((data ?? []).map(mapPostRecord));
}

export async function fetchPostComments(postId: string) {
  const { data, error } = await supabaseClient
    .from("post_comments")
    .select(
      `
      id,
      post_id,
      author_id,
      parent_comment_id,
      content,
      created_at,
      updated_at,
      profiles!post_comments_author_id_fkey (
        id,
        display_name,
        avatar_url
      )
    `
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as Array<{
    id: string;
    post_id: string;
    author_id: string;
    parent_comment_id: string | null;
    content: string;
    created_at: string;
    updated_at: string;
    profiles?: {
      id?: string;
      display_name?: string | null;
      avatar_url?: string | null;
    } | null;
  }>).map(
    (row): PostCommentItem => ({
      id: row.id,
      post_id: row.post_id,
      author_id: row.author_id,
      parent_comment_id: row.parent_comment_id,
      content: row.content,
      created_at: row.created_at,
      updated_at: row.updated_at,
      author: {
        id: row.profiles?.id ?? row.author_id,
        name: row.profiles?.display_name || "Traveler",
        avatarUrl: row.profiles?.avatar_url ?? null
      }
    })
  );
}

export async function fetchPostReactions(postId: string) {
  const { data, error } = await supabaseClient
    .from("post_reactions")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchAdminPosts() {
  const { data, error } = await supabaseClient
    .from("posts")
    .select(POST_SELECT)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapPostRecord);
}

export async function savePost(values: PostFormValues) {
  const payload = sanitizePostInput(values);
  // Supabase client typing in this repo predates the hand-maintained schema extensions for `posts`.
  // Casting is kept local to the mutation layer so the rest of the app stays typed.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postsTable = supabaseClient.from("posts") as any;

  if (values.id) {
    const { data, error } = await postsTable
      .update(payload)
      .eq("id", values.id)
      .select(POST_SELECT)
      .single();

    if (error) {
      throw error;
    }

    return mapPostRecord(data);
  }

  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user) {
    throw userError ?? new Error("No authenticated user found.");
  }

  const { data, error } = await postsTable
    .insert({
      author_id: userData.user.id,
      ...payload
    })
    .select(POST_SELECT)
    .single();

  if (error) {
    throw error;
  }

  return mapPostRecord(data);
}

export async function deletePost(postId: string) {
  const { error } = await supabaseClient.from("posts").delete().eq("id", postId);

  if (error) {
    throw error;
  }
}

export async function uploadPostMedia(postId: string, files: File[]) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const { data: existingMedia, error: mediaError } = await postMediaTable
    .select("sort_order")
    .eq("post_id", postId)
    .order("sort_order", { ascending: false })
    .limit(1);

  if (mediaError) {
    throw mediaError;
  }

  let nextSortOrder = (existingMedia?.[0]?.sort_order ?? -1) + 1;

  for (const file of files) {
    const safeName = `${Date.now()}-${file.name.replace(/\s+/g, "-").toLowerCase()}`;
    const storagePath = `posts/${postId}/${safeName}`;
    const uploadResult = await supabaseClient.storage.from("post-media").upload(storagePath, file, {
      upsert: false
    });

    if (uploadResult.error) {
      throw uploadResult.error;
    }

    const { data: publicUrlData } = supabaseClient.storage.from("post-media").getPublicUrl(storagePath);
    const { error } = await postMediaTable.insert({
      post_id: postId,
      media_type: "image",
      media_url: publicUrlData.publicUrl,
      thumbnail_url: publicUrlData.publicUrl,
      sort_order: nextSortOrder
    });

    if (error) {
      throw error;
    }

    nextSortOrder += 1;
  }
}

export async function removePostMedia(mediaId: string, mediaUrl: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const storagePath = toStoragePath(mediaUrl);
  if (storagePath) {
    const storageResult = await supabaseClient.storage.from("post-media").remove([storagePath]);
    if (storageResult.error) {
      throw storageResult.error;
    }
  }

  const { error } = await postMediaTable.delete().eq("id", mediaId);
  if (error) {
    throw error;
  }
}

export async function updatePostMediaSortOrder(mediaId: string, sortOrder: number) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const { error } = await postMediaTable
    .update({ sort_order: sortOrder })
    .eq("id", mediaId);

  if (error) {
    throw error;
  }
}
