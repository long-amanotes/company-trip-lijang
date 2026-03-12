import { UserRound } from "lucide-react";
import { useState } from "react";

import { getAnonymousAvatarUrl } from "@/lib/avatars";
import { cn } from "@/lib/utils";

export function QnaAnonymousAvatar({
  id,
  size = "md",
}: {
  id?: string;
  size?: "sm" | "md";
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const avatarUrl = getAnonymousAvatarUrl(id);
  const sizeClass = size === "sm" ? "h-8 w-8" : "h-10 w-10";

  if (!imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt="Anonymous"
        aria-label="Anonymous"
        className={cn(
          "shrink-0 rounded-full border border-border/70 object-cover",
          sizeClass
        )}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted text-muted-foreground",
        sizeClass
      )}
      aria-label="Anonymous"
    >
      <UserRound className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
    </div>
  );
}
