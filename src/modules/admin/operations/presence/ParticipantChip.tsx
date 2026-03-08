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
  const avatarSize = size === "md" ? "h-6 w-6 text-[10px]" : "h-5 w-5 text-[9px]";

  return (
    <div
      title={`${name}${lastSeenAt ? ` — ${formatRelative(lastSeenAt)}` : ""}`}
      className={cn(
        "group flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-1 transition-colors hover:bg-white/[0.07]",
        className,
      )}
    >
      <UserAvatar
        avatarUrl={avatarUrl}
        name={name}
        fallbackSeed={userId ?? email}
        className={cn(avatarSize, "flex-shrink-0")}
        fallbackClassName="text-[9px]"
      />
      <span className="max-w-[96px] truncate text-[11px] font-medium leading-none text-slate-300">
        {name}
      </span>
      {lastSeenAt && (
        <span className="hidden text-[9px] text-slate-600 group-hover:inline">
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

export function ParticipantAvatarStack({ participants, max = 5, size = "h-7 w-7 text-[10px]" }: ParticipantAvatarStackProps) {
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
            fallbackClassName="text-[9px]"
          />
        );
      })}
      {overflow > 0 && (
        <div
          className={cn(
            size,
            "flex items-center justify-center rounded-full bg-white/[0.08] text-[9px] font-semibold text-slate-400 ring-2 ring-slate-900",
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
