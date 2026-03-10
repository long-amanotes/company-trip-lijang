import { useEffect, useMemo, useState } from "react";

import { getPoolAvatarUrl } from "@/lib/avatars";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  avatarUrl: string | null | undefined;
  name: string;
  /** Seed for pool avatar when user has no avatar (e.g. user id) — same seed = same fallback image. */
  fallbackSeed?: string | null;
  alt?: string;
  className?: string;
  fallbackClassName?: string;
}

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return "?";
  }

  return parts.map((part) => part.slice(0, 1).toUpperCase()).join("");
}

export function UserAvatar({
  avatarUrl,
  name,
  fallbackSeed,
  alt,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [poolImageFailed, setPoolImageFailed] = useState(false);
  const initials = useMemo(() => getInitials(name), [name]);
  const poolUrl = useMemo(() => getPoolAvatarUrl(fallbackSeed ?? undefined), [fallbackSeed]);

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  useEffect(() => {
    setPoolImageFailed(false);
  }, [poolUrl]);

  if (avatarUrl && !imageFailed) {
    return (
      <img
        src={avatarUrl}
        alt={alt ?? `${name} avatar`}
        referrerPolicy="no-referrer"
        className={cn("aspect-square shrink-0 rounded-full object-cover ring-1 ring-white/10 shadow-inner", className)}
        onError={() => setImageFailed(true)}
      />
    );
  }

  if (!poolImageFailed) {
    return (
      <img
        src={poolUrl}
        alt={alt ?? `${name} avatar`}
        referrerPolicy="no-referrer"
        className={cn("aspect-square shrink-0 rounded-full object-cover ring-1 ring-white/10 shadow-inner", className)}
        onError={() => setPoolImageFailed(true)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-square shrink-0 items-center justify-center rounded-full bg-white/[0.08] font-semibold text-white ring-1 ring-white/10 shadow-inner",
        className,
        fallbackClassName
      )}
      aria-label={alt ?? `${name} avatar`}
    >
      {initials}
    </div>
  );
}
