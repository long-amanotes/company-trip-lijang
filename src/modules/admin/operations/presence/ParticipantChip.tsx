import { UserAvatar } from "@/components/common/user-avatar";
import { cn } from "@/lib/utils";

interface ParticipantChipProps {
  displayName: string | null;
  avatarUrl: string | null;
  email: string;
  userId?: string | null;
  lastSeenAt?: string;
  size?: "sm" | "md";
  className?: string;
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

export function ParticipantChip({
  displayName,
  avatarUrl,
  email,
  userId,
  lastSeenAt,
  size = "sm",
  className,
}: ParticipantChipProps) {
  const name = displayName || email.split("@")[0] || "User";
  const avatarSize = size === "md" ? "h-6 w-6 typography-label" : "h-5 w-5 text-[0.625rem]";

  return (
    <div
      title={`${name}${lastSeenAt ? ` — ${formatRelative(lastSeenAt)}` : ""}`}
      className={cn(
        "group flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2 py-1 transition-colors hover:bg-accent/70",
        className,
      )}
    >
      <UserAvatar
        avatarUrl={avatarUrl}
        name={name}
        fallbackSeed={userId ?? email}
        className={cn(avatarSize, "flex-shrink-0")}
        fallbackClassName="text-[0.625rem]"
      />
      <span className="max-w-[96px] truncate typography-metadata font-medium leading-none text-foreground/85">
        {name}
      </span>
      {lastSeenAt && (
        <span className="hidden text-[0.625rem] text-muted-foreground/80 group-hover:inline">
          {formatRelative(lastSeenAt)}
        </span>
      )}
    </div>
  );
}

/** Stacked avatar-only chips — shows up to `max` avatars then a "+N" overflow. */
interface ParticipantAvatarStackProps {
  participants: Array<{ user_id: string; display_name: string | null; avatar_url: string | null; email: string }>;
  max?: number;
  size?: string;
}

export function ParticipantAvatarStack({ participants, max = 5, size = "h-7 w-7 typography-label" }: ParticipantAvatarStackProps) {
  const visible = participants.slice(0, max);
  const overflow = participants.length - max;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((p) => {
        const name = p.display_name || p.email.split("@")[0] || "User";
        return (
          <UserAvatar
            key={p.user_id}
            avatarUrl={p.avatar_url}
            name={name}
            fallbackSeed={p.user_id}
            className={cn(size, "ring-2 ring-slate-900")}
            fallbackClassName="text-[0.625rem]"
          />
        );
      })}
      {overflow > 0 && (
        <div
          className={cn(
            size,
            "flex items-center justify-center rounded-full bg-accent/80 text-[0.625rem] font-semibold text-muted-foreground ring-2 ring-slate-900",
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
