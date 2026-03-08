import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BedDouble,
  Bus,
  FileLock2,
  Mail,
  Phone,
  Plane,
  RefreshCcw,
  ShieldCheck
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import {
  trackPassportStatusViewed,
  trackProfileAssignmentViewed,
  trackProfileViewed,
  trackUiClick,
} from "@/analytics/analytics-service";
import { PresenceWidget } from "@/components/common/presence-widget";
import { UserAvatar } from "@/components/common/user-avatar";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getPostPath } from "@/lib/post-paths";
import { getProfilePath } from "@/lib/profile-paths";
import { useProfilePage } from "@/modules/profile/hooks/useProfilePage";
import { PostCard } from "@/modules/posts/components/PostCard";
import type { ProfileFlight, ProfileReplyItem, TravelerProfile } from "@/modules/profile/types/profile.types";

const flightDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric"
});

const flightTimeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});

const syncFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit"
});

const HOTLINES = [
  { label: "Tour Director", phone: "+1 (555) 902-1044" },
  { label: "Local Support", phone: "+1 (555) 332-1900" },
  { label: "Insurance", phone: "+1 (555) 887-2201" }
] as const;

type TimelineTab = "posts" | "replies";
type StatusTone = "success" | "warning" | "danger" | "neutral";

function formatRelativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatFlightDate(value: string | null | undefined) {
  if (!value) {
    return "TBD";
  }

  return flightDateFormatter.format(new Date(value));
}

function formatFlightTime(value: string | null | undefined) {
  if (!value) {
    return "--:--";
  }

  return flightTimeFormatter.format(new Date(value));
}

function formatLastSynced(value: string | null) {
  if (!value) {
    return "Pending first sync";
  }

  return syncFormatter.format(new Date(value));
}

function resolveStatusTone(status: string | null | undefined): StatusTone {
  const normalized = status?.toLowerCase().trim();

  if (!normalized) {
    return "neutral";
  }

  if (
    normalized.includes("approved") ||
    normalized.includes("submitted") ||
    normalized.includes("complete") ||
    normalized.includes("not required")
  ) {
    return "success";
  }

  if (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("needs") ||
    normalized.includes("signature") ||
    normalized.includes("re-check")
  ) {
    return "warning";
  }

  if (normalized.includes("missing") || normalized.includes("expired") || normalized.includes("rejected")) {
    return "danger";
  }

  return "neutral";
}

function StatusBadge({ value }: { value: string }) {
  const tone = resolveStatusTone(value);

  return (
    <span
      className={cn(
        "inline-flex min-w-[108px] items-center justify-center rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]",
        tone === "success" && "border-white/10 bg-white text-black",
        tone === "warning" && "border-white/15 bg-white/[0.05] text-white",
        tone === "danger" && "border-rose-500/20 bg-rose-500/10 text-rose-200",
        tone === "neutral" && "border-white/10 bg-white/[0.03] text-slate-400"
      )}
    >
      {value}
    </span>
  );
}

function DocumentStatusTile({
  label,
  value,
  hidden = false
}: {
  label: string;
  value: string | null;
  hidden?: boolean;
}) {
  return (
    <div className="flex min-w-[140px] flex-col gap-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">{label}</span>
      <StatusBadge value={hidden ? "Private" : value || "Pending"} />
    </div>
  );
}

function FlightCard({ flight, label }: { flight: ProfileFlight | null; label: string }) {
  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">{label}</p>
          <p className="mt-2 text-xl font-semibold text-white">{flight?.airline ? `${flight.airline} ${flight.code}` : flight?.code || "Awaiting assignment"}</p>
          <p className="mt-1 text-xs text-slate-500">{flight ? formatFlightDate(flight.departure_time) : "Flight details will appear here once assigned."}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">Direction</p>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-white">{flight?.direction || "TBD"}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/8 pt-4">
        <div>
          <p className="text-2xl font-semibold text-white">{flight?.origin_airport || "---"}</p>
          <p className="text-xs text-slate-500">{formatFlightTime(flight?.departure_time)}</p>
        </div>

        <div className="flex flex-1 items-center justify-center px-4">
          <div className="relative h-px w-full bg-white/10">
            <Plane className="absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white" />
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-semibold text-white">{flight?.destination_airport || "---"}</p>
          <p className="text-xs text-slate-500">{formatFlightTime(flight?.arrival_time)}</p>
        </div>
      </div>
    </div>
  );
}

function LogisticsCard({
  icon: Icon,
  label,
  subtitle,
  value
}: {
  icon: typeof Bus;
  label: string;
  subtitle: string;
  value: string | null;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.6rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-6">
      <div className="space-y-2">
        <div className="inline-flex rounded-xl border border-white/8 bg-white/[0.03] p-2 text-white">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">{label}</h3>
          <p className="mt-1 text-sm text-slate-300">{subtitle}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-4xl font-semibold italic tracking-tight text-white">{value || "TBD"}</p>
      </div>
    </div>
  );
}

function ReplyCard({ reply }: { reply: ProfileReplyItem }) {
  return (
    <article className="rounded-[1.6rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <Link to={getProfilePath(reply.postAuthorId)} className="shrink-0 transition-transform hover:scale-[1.02]">
            <UserAvatar avatarUrl={reply.postAuthorAvatarUrl} name={reply.postAuthorName} fallbackSeed={reply.postAuthorId} className="h-11 w-11 text-sm" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-white">Replied in {reply.postTitle || "Trip thread"}</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-500">{formatRelativeTime(reply.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Thread by{" "}
              <Link to={getProfilePath(reply.postAuthorId)} className="text-white transition-colors hover:text-slate-300">
                {reply.postAuthorName}
              </Link>
            </p>
          </div>
        </div>

        <Button asChild variant="ghost" size="sm" className="rounded-full">
          <Link to={getPostPath(reply.postId)}>
            Open thread
            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="mt-4 rounded-[1.2rem] border border-white/8 bg-black/20 p-4">
        <p className="whitespace-pre-wrap text-sm leading-6 text-white">{reply.content}</p>
      </div>

      <div className="mt-4 rounded-[1.2rem] border border-white/8 bg-white/[0.02] p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">Original post</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{reply.postPreview}</p>
      </div>
    </article>
  );
}

function TimelineEmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 text-xl text-slate-500">+</div>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}

function ProfileFooter({ profile }: { profile: TravelerProfile }) {
  return (
    <footer className="flex flex-col gap-4 border-t border-white/8 pt-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="h-2 w-2 rounded-full bg-emerald-400" />
        <p>Last synced: {formatLastSynced(profile.lastSyncedAt)}</p>
      </div>

      <div className="flex items-center gap-5">
        <Link to="/info" className="transition-colors hover:text-white">
          Trip Guide
        </Link>
        <Link to="/qna" className="transition-colors hover:text-white">
          Q&A
        </Link>
        <Link to="/dashboard" className="transition-colors hover:text-white">
          Feed
        </Link>
      </div>
    </footer>
  );
}

function LoadingState() {
  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-[2rem] border border-white/8 bg-white/[0.03] p-8">
          <div className="flex items-center gap-5">
            <div className="h-24 w-24 rounded-full bg-white/[0.08]" />
            <div className="space-y-3">
              <div className="h-5 w-32 rounded-full bg-white/[0.08]" />
              <div className="h-10 w-72 rounded-full bg-white/[0.06]" />
              <div className="h-4 w-48 rounded-full bg-white/[0.05]" />
            </div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-56 rounded-[1.6rem] border border-white/8 bg-white/[0.03]" />
          <div className="h-56 rounded-[1.6rem] border border-white/8 bg-white/[0.03]" />
        </div>
      </div>
    </PageContainer>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-rose-500/20 bg-rose-500/10 p-8 text-center">
        <p className="text-lg font-semibold text-white">Profile unavailable</p>
        <p className="mt-3 text-sm text-rose-100">{message}</p>
        <Button asChild className="mt-6 rounded-full bg-white text-black hover:bg-white/90">
          <Link to="/dashboard">Back to feed</Link>
        </Button>
      </div>
    </PageContainer>
  );
}

function NotFoundState() {
  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/8 bg-white/[0.03] p-8 text-center">
        <p className="text-lg font-semibold text-white">Traveler not found</p>
        <p className="mt-3 text-sm text-slate-400">This profile is not in the authenticated traveler directory.</p>
        <Button asChild className="mt-6 rounded-full bg-white text-black hover:bg-white/90">
          <Link to="/dashboard">Back to feed</Link>
        </Button>
      </div>
    </PageContainer>
  );
}

export function ProfilePage() {
  const { t } = useTranslation("profile");
  const { profileId } = useParams();
  const profileQuery = useProfilePage(profileId);
  const [activeTab, setActiveTab] = useState<TimelineTab>("posts");
  const trackedProfile = profileQuery.data?.profile;
  const trackedPosts = profileQuery.data?.posts ?? [];
  const trackedReplies = profileQuery.data?.replies ?? [];

  useEffect(() => {
    setActiveTab("posts");
  }, [profileId]);

  const tabMeta = useMemo(
    () => [
      { key: "posts" as const, label: trackedProfile?.isOwnProfile ? "My Posts" : "Posts", count: trackedPosts.length },
      { key: "replies" as const, label: "Replies", count: trackedReplies.length }
    ],
    [trackedPosts.length, trackedProfile?.isOwnProfile, trackedReplies.length]
  );

  useEffect(() => {
    if (!trackedProfile?.id) {
      return;
    }

    void trackProfileViewed();
  }, [trackedProfile?.id]);

  useEffect(() => {
    if (!trackedProfile?.id) {
      return;
    }

    void trackProfileAssignmentViewed("profile");
    void trackProfileAssignmentViewed("flight");
    void trackProfileAssignmentViewed("hotel");
  }, [trackedProfile?.id]);

  useEffect(() => {
    if (!trackedProfile?.id || !trackedProfile.canViewPrivateDetails) {
      return;
    }

    void trackPassportStatusViewed();
  }, [trackedProfile?.canViewPrivateDetails, trackedProfile?.id]);

  if (profileQuery.isLoading) {
    return <LoadingState />;
  }

  if (profileQuery.error) {
    return <ErrorState message={profileQuery.error instanceof Error ? profileQuery.error.message : t("unknownError")} />;
  }

  if (!profileQuery.data) {
    return <NotFoundState />;
  }

  const { profile, posts, replies } = profileQuery.data;

  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-5xl space-y-8">
        <motion.header
          className="flex flex-col gap-6 border-b border-white/8 pb-8 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start gap-5">
            <UserAvatar avatarUrl={profile.avatarUrl} name={profile.displayName} fallbackSeed={profile.id} className="h-24 w-24 text-xl md:h-28 md:w-28 md:text-2xl" />

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-500">
                  {profile.isOwnProfile ? "Your Trip Pass" : "Traveler Profile"}
                </p>
                <h1 className="mt-2 text-4xl font-semibold uppercase tracking-[0.02em] text-white md:text-5xl">{profile.displayName}</h1>
                {profile.email ? (
                  <a href={`mailto:${profile.email}`} className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white">
                    <Mail className="h-4 w-4" />
                    {profile.email}
                  </a>
                ) : (
                  <p className="mt-2 text-sm font-medium text-slate-500">Traveler directory entry</p>
                )}
              </div>

              <div className="flex flex-wrap gap-3" data-ph-mask data-ph-no-capture>
                <DocumentStatusTile label="Passport" value={profile.passportStatus} hidden={!profile.canViewPrivateDetails} />
                <DocumentStatusTile label="Visa Status" value={profile.visaStatus} hidden={!profile.canViewPrivateDetails} />
                {profile.canViewPrivateDetails && profile.requiredDocumentsStatus && (
                  <DocumentStatusTile label="Documents" value={profile.requiredDocumentsStatus} />
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:min-w-[320px]">
            <LogisticsCard icon={Bus} label="Bus Transfer" subtitle="Shared group logistics" value={profile.busNumber} />
            <LogisticsCard icon={BedDouble} label="Hotel Room" subtitle="Where the team can find you" value={profile.hotelRoomNumber} />
          </div>
        </motion.header>

        <PresenceWidget profileId={profileId} className="mt-1 mb-1" />

        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }} className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Flight Itinerary</h2>
              <p className="mt-2 text-sm text-slate-400">Directly from the traveler allocation record so group logistics stay aligned.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FlightCard label="Outbound" flight={profile.outboundFlight} />
            <FlightCard label="Return" flight={profile.returnFlight} />
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]"
        >
          <div className="space-y-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Emergency Hotline</h2>
              <p className="mt-2 text-sm text-slate-400">Quick contact shortcuts while everyone is moving between airport, hotel, and activity venues.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {HOTLINES.map((hotline) => (
                <div key={hotline.label} className="flex items-center justify-between gap-4 rounded-[1.2rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{hotline.label}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">{hotline.phone}</p>
                  </div>
                  <Button asChild className="h-9 rounded-full bg-white px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-black hover:bg-white/90">
                    <a
                      href={`tel:${hotline.phone.replace(/[^\d+]/g, "")}`}
                      onClick={() => {
                        void trackUiClick({
                          click_target: hotline.label,
                          cta_name: "profile_hotline_call",
                          feature_name: "profile_hotline",
                          interaction_type: "tel_link",
                        });
                      }}
                    >
                      <Phone className="mr-1.5 h-3.5 w-3.5" />
                      Call
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-[1.6rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-5">
            <div className="flex items-start gap-3">
              {profile.canViewPrivateDetails ? (
                <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
              ) : (
                <FileLock2 className="mt-0.5 h-5 w-5 text-slate-400" />
              )}
              <div>
                <h3 className="text-sm font-semibold text-white">{profile.canViewPrivateDetails ? "Private details unlocked" : "Private details hidden"}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {profile.canViewPrivateDetails
                    ? "Passport, visa, and submission progress are visible here because this is your profile or you are viewing as admin."
                    : "Passport, visa, and submission notes stay visible only to the traveler and admins. Shared logistics stay visible so the group can find each other."}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[1.2rem] border border-white/8 bg-black/20 p-4" data-ph-mask data-ph-no-capture>
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <RefreshCcw className="h-4 w-4 text-slate-400" />
                Sync status
              </div>
              <p className="mt-2 text-sm text-slate-400">{formatLastSynced(profile.lastSyncedAt)}</p>
            </div>

            {profile.canViewPrivateDetails && profile.notes && (
              <div className="mt-4 rounded-[1.2rem] border border-white/8 bg-white/[0.02] p-4" data-ph-mask data-ph-no-capture>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">Ops note</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{profile.notes}</p>
              </div>
            )}
          </aside>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="space-y-6 pt-4">
          <div className="flex flex-wrap items-center gap-3 border-b border-white/8 pb-4">
            {tabMeta.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  activeTab === tab.key
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                <span className={cn("rounded-full px-2 py-0.5 text-[11px]", activeTab === tab.key ? "bg-black/10 text-black" : "bg-white/[0.05] text-slate-500")}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {activeTab === "posts" ? (
            <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_45%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))] backdrop-blur-md">
              {posts.length === 0 ? (
                <TimelineEmptyState label={profile.isOwnProfile ? "No posts yet. Share your trip moments." : "No public trip posts from this traveler yet."} />
              ) : (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {replies.length === 0 ? (
                <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))]">
                  <TimelineEmptyState label={profile.isOwnProfile ? "No replies yet. Jump into a thread when the trip starts moving." : "No recent thread replies from this traveler yet."} />
                </div>
              ) : (
                replies.map((reply) => <ReplyCard key={reply.id} reply={reply} />)
              )}
            </div>
          )}
        </motion.section>

        <ProfileFooter profile={profile} />
      </div>
    </PageContainer>
  );
}
