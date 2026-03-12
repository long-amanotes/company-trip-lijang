import { useCallback, useEffect, useRef, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import type { AppIdentity } from "@/types/app";
import { fetchPresenceForPage, type PresenceEntry } from "@/analytics/presence-service";
import { ParticipantChip } from "@/modules/admin/operations/presence/ParticipantChip";

const POLL_INTERVAL_MS = 20_000;

interface PresenceWidgetProps {
  /** Filter by exact page_path */
  pagePath?: string;
  /** Filter by post_id inside context */
  postId?: string;
  /** Filter by profile_id inside context */
  profileId?: string;
  /** Filter by question_id inside context */
  questionId?: string;
  className?: string;
}

/**
 * Shows a compact "X people viewing" row with participant chips.
 * Visible only to admins; renders nothing for regular users.
 */
export function PresenceWidget({ pagePath, postId, profileId, questionId, className }: PresenceWidgetProps) {
  const { data: identity } = useGetIdentity<AppIdentity>();
  const [viewers, setViewers] = useState<PresenceEntry[]>([]);
  const isMountedRef = useRef(true);

  const fetch = useCallback(async () => {
    const data = await fetchPresenceForPage({ page_path: pagePath, post_id: postId, profile_id: profileId, question_id: questionId });
    if (isMountedRef.current) setViewers(data);
  }, [pagePath, postId, profileId, questionId]);

  useEffect(() => {
    isMountedRef.current = true;

    if (identity?.role !== "admin") return;

    void fetch();
    const id = setInterval(() => void fetch(), POLL_INTERVAL_MS);
    return () => {
      isMountedRef.current = false;
      clearInterval(id);
    };
  }, [identity?.role, fetch]);

  if (identity?.role !== "admin" || viewers.length === 0) return null;

  return (
    <div className={className}>
      <p className="mb-1.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground/80">
        {viewers.length === 1 ? "1 person viewing" : `${viewers.length} people viewing`}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {viewers.map((v) => (
          <ParticipantChip
            key={v.user_id}
            displayName={v.display_name}
            avatarUrl={v.avatar_url}
            email={v.email}
            userId={v.user_id}
            lastSeenAt={v.last_seen_at}
          />
        ))}
      </div>
    </div>
  );
}
