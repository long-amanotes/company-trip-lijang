import type { AppRole } from "@/types/app";
import type { Database } from "@/types/database";
import { fetchPostsByAuthor } from "@/modules/posts/lib/postApi";
import type { ProfileFlight, ProfilePageData, ProfileReplyItem } from "@/modules/profile/types/profile.types";
import { supabaseClient } from "@/utility/supabase-client";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type PublicProfileRow = Database["public"]["Tables"]["profile_public_details"]["Row"];
type SubmissionRow = Database["public"]["Tables"]["user_submissions"]["Row"];
type FlightRow = Database["public"]["Tables"]["flights"]["Row"];

type ViewerContext = {
  userId: string;
  role: AppRole;
};

type AllocationWithFlights = {
  updated_at: string;
  bus_number: string | null;
  hotel_room_number: string | null;
  outbound_flight?: FlightRow | null;
  return_flight?: FlightRow | null;
} | null;

type ReplyRow = {
  id: string;
  post_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  posts?: {
    id: string;
    title: string | null;
    content: string;
    author_id: string;
    profiles?: {
      id?: string;
      display_name?: string | null;
      avatar_url?: string | null;
    } | null;
  } | null;
};

function fallbackProfileName(profile: Pick<ProfileRow, "display_name" | "email">) {
  return profile.display_name?.trim() || profile.email.split("@")[0] || "Traveler";
}

function resolvePublicProfileName(
  publicProfile: Pick<PublicProfileRow, "display_name"> | null,
  privateProfile?: Pick<ProfileRow, "display_name" | "email"> | null
) {
  if (publicProfile?.display_name?.trim()) {
    return publicProfile.display_name.trim();
  }

  if (privateProfile) {
    return fallbackProfileName(privateProfile);
  }

  return "Traveler";
}

function truncate(value: string, maxLength = 160) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

async function getViewerContext(): Promise<ViewerContext> {
  const { data: userData, error: userError } = await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    throw userError ?? new Error("No authenticated user found.");
  }

  const userId = userData.user.id;
  const { data: roleRow } = await supabaseClient
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    userId,
    role: ((roleRow as { role?: AppRole } | null)?.role ?? "user") as AppRole
  };
}

async function fetchAllocationWithFlights(userId: string): Promise<AllocationWithFlights> {
  // Supabase relation typings in this repo do not include the nested flight aliases yet.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allocationsTable = supabaseClient.from("user_allocations") as any;
  const { data, error } = await allocationsTable
    .select(
      `
      updated_at,
      bus_number,
      hotel_room_number,
      outbound_flight:flights!user_allocations_outbound_flight_id_fkey (
        id,
        code,
        direction,
        origin_airport,
        destination_airport,
        airline,
        departure_time,
        arrival_time,
        notes
      ),
      return_flight:flights!user_allocations_return_flight_id_fkey (
        id,
        code,
        direction,
        origin_airport,
        destination_airport,
        airline,
        departure_time,
        arrival_time,
        notes
      )
    `
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data as AllocationWithFlights) ?? null;
}

async function fetchProfileReplies(userId: string): Promise<ProfileReplyItem[]> {
  // Supabase relation typings in this repo do not include nested post/profile joins yet.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const commentsTable = supabaseClient.from("post_comments") as any;
  const { data, error } = await commentsTable
    .select(
      `
      id,
      post_id,
      content,
      created_at,
      updated_at,
      posts!post_comments_post_id_fkey (
        id,
        title,
        content,
        author_id,
        profiles!posts_author_id_fkey (
          id,
          display_name,
          avatar_url
        )
      )
    `
    )
    .eq("author_id", userId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    throw error;
  }

  return ((data ?? []) as ReplyRow[])
    .filter((row) => row.posts?.id)
    .map((row) => ({
      id: row.id,
      postAuthorAvatarUrl: row.posts?.profiles?.avatar_url ?? null,
      postAuthorId: row.posts?.profiles?.id ?? row.posts?.author_id ?? "",
      postAuthorName: row.posts?.profiles?.display_name || "Traveler",
      postId: row.post_id,
      postPreview: truncate(row.posts?.content ?? ""),
      postTitle: row.posts?.title ?? null,
      content: row.content,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
}

function toFlightSummary(flight: FlightRow | null | undefined): ProfileFlight | null {
  if (!flight) {
    return null;
  }

  return {
    id: flight.id,
    code: flight.code,
    direction: flight.direction,
    origin_airport: flight.origin_airport,
    destination_airport: flight.destination_airport,
    airline: flight.airline,
    departure_time: flight.departure_time,
    arrival_time: flight.arrival_time,
    notes: flight.notes
  };
}

function resolveLastSyncedAt(values: Array<string | null | undefined>) {
  const timestamps = values
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value));

  if (timestamps.length === 0) {
    return null;
  }

  return new Date(Math.max(...timestamps)).toISOString();
}

export async function fetchProfilePage(profileId?: string): Promise<ProfilePageData | null> {
  const viewer = await getViewerContext();
  const targetProfileId = profileId ?? viewer.userId;
  const canViewPrivateDetails = viewer.userId === targetProfileId || viewer.role === "admin";
  const canViewLogistics = canViewPrivateDetails;

  const privateProfilePromise = canViewPrivateDetails
    ? supabaseClient
        .from("profiles")
        .select("id, email, display_name, avatar_url, created_at, updated_at")
        .eq("id", targetProfileId)
        .maybeSingle()
    : Promise.resolve({
        data: null,
        error: null
      } as {
        data: Pick<ProfileRow, "id" | "email" | "display_name" | "avatar_url" | "created_at" | "updated_at"> | null;
        error: null;
      });

  const submissionPromise = canViewPrivateDetails
    ? supabaseClient
        .from("user_submissions")
        .select("passport_status, visa_status, required_documents_status, notes, updated_at")
        .eq("user_id", targetProfileId)
        .maybeSingle()
    : Promise.resolve({
        data: null,
        error: null
      } as {
        data: Pick<SubmissionRow, "passport_status" | "visa_status" | "required_documents_status" | "notes" | "updated_at"> | null;
        error: null;
      });

  const allocationPromise = canViewLogistics ? fetchAllocationWithFlights(targetProfileId) : Promise.resolve(null);

  const [publicProfileResponse, privateProfileResponse, allocation, posts, replies, submissionResponse] = await Promise.all([
    supabaseClient
      .from("profile_public_details")
      .select("profile_id, display_name, avatar_url, trip_essentials_markdown, created_at, updated_at")
      .eq("profile_id", targetProfileId)
      .maybeSingle(),
    privateProfilePromise,
    allocationPromise,
    fetchPostsByAuthor(targetProfileId),
    fetchProfileReplies(targetProfileId),
    submissionPromise
  ]);

  if (publicProfileResponse.error) {
    throw publicProfileResponse.error;
  }

  if (privateProfileResponse.error) {
    throw privateProfileResponse.error;
  }

  if (submissionResponse.error) {
    throw submissionResponse.error;
  }

  const publicProfile = publicProfileResponse.data as PublicProfileRow | null;
  const privateProfile = privateProfileResponse.data as ProfileRow | null;

  if (!publicProfile && !privateProfile) {
    return null;
  }

  const submission = submissionResponse.data;

  return {
    profile: {
      id: targetProfileId,
      displayName: resolvePublicProfileName(publicProfile, privateProfile),
      email: canViewPrivateDetails ? privateProfile?.email ?? null : null,
      avatarUrl: publicProfile?.avatar_url ?? privateProfile?.avatar_url ?? null,
      tripEssentialsMarkdown: publicProfile?.trip_essentials_markdown ?? null,
      passportStatus: submission?.passport_status ?? null,
      visaStatus: submission?.visa_status ?? null,
      requiredDocumentsStatus: submission?.required_documents_status ?? null,
      notes: submission?.notes ?? null,
      busNumber: allocation?.bus_number ?? null,
      hotelRoomNumber: allocation?.hotel_room_number ?? null,
      outboundFlight: toFlightSummary(allocation?.outbound_flight),
      returnFlight: toFlightSummary(allocation?.return_flight),
      lastSyncedAt: resolveLastSyncedAt([publicProfile?.updated_at, privateProfile?.updated_at, allocation?.updated_at, submission?.updated_at]),
      isOwnProfile: viewer.userId === targetProfileId,
      canViewPrivateDetails,
      canViewLogistics
    },
    posts,
    replies
  };
}
