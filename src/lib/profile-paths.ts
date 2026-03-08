export function getProfilePath(profileId: string | null | undefined, currentUserId?: string | null) {
  if (!profileId || (currentUserId && profileId === currentUserId)) {
    return "/profile";
  }

  return `/profile/${encodeURIComponent(profileId)}`;
}
