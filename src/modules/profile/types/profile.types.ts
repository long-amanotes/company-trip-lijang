import type { FeedPost } from "@/modules/posts/types/post.types";
import type { Database } from "@/types/database";

export type ProfileFlight = Pick<
  Database["public"]["Tables"]["flights"]["Row"],
  | "id"
  | "code"
  | "direction"
  | "origin_airport"
  | "destination_airport"
  | "airline"
  | "departure_time"
  | "arrival_time"
  | "notes"
>;

export interface ProfileReplyItem {
  id: string;
  postAuthorAvatarUrl: string | null;
  postAuthorId: string;
  postAuthorName: string;
  postId: string;
  postPreview: string;
  postTitle: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface TravelerProfile {
  id: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  tripEssentialsMarkdown: string | null;
  passportStatus: string | null;
  visaStatus: string | null;
  requiredDocumentsStatus: string | null;
  notes: string | null;
  busNumber: string | null;
  hotelRoomNumber: string | null;
  outboundFlight: ProfileFlight | null;
  returnFlight: ProfileFlight | null;
  lastSyncedAt: string | null;
  isOwnProfile: boolean;
  canViewPrivateDetails: boolean;
  canViewLogistics: boolean;
}

export interface ProfilePageData {
  profile: TravelerProfile;
  posts: FeedPost[];
  replies: ProfileReplyItem[];
}
