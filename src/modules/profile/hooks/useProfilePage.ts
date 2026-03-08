import { useQuery } from "@tanstack/react-query";

import { fetchProfilePage } from "@/modules/profile/lib/profileApi";

export const profileKeys = {
  detail: (profileId?: string) => ["profile", profileId ?? "me"] as const
};

export function useProfilePage(profileId?: string) {
  return useQuery({
    queryKey: profileKeys.detail(profileId),
    queryFn: () => fetchProfilePage(profileId)
  });
}
