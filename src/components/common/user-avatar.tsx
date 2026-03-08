import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

interface UserAvatarProps {
  avatarUrl: string | null | undefined;
  name: string;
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

export function UserAvatar({ avatarUrl, name, alt, className, fallbackClassName }: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = useMemo(() => getInitials(name), [name]);

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  if (avatarUrl && !imageFailed) {
    return (
      <img
        src={avatarUrl}
        alt={alt ?? `${name} avatar`}
        referrerPolicy="no-referrer"
        className={cn("rounded-full object-cover ring-1 ring-white/10 shadow-inner", className)}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-white/[0.08] font-semibold text-white ring-1 ring-white/10 shadow-inner",
        className,
        fallbackClassName
      )}
      aria-label={alt ?? `${name} avatar`}
    >
      {initials}
    </div>
  );
}
