export function getPostPath(postId: string | null | undefined) {
  if (!postId) {
    return "/dashboard";
  }

  return `/posts/${encodeURIComponent(postId)}`;
}
