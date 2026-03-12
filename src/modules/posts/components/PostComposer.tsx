import { ImagePlus, LoaderCircle, SendHorizontal, X } from "lucide-react";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { getProfilePath } from "@/lib/profile-paths";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { usePostFeedMutations } from "@/modules/posts/hooks/usePosts";
import type { AppIdentity } from "@/types/app";

type PendingMedia = {
  file: File;
  id: string;
  previewUrl: string;
};

export function PostComposer() {
  const { t } = useTranslation(["errors", "common"]);
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { createFeedPostMutation } = usePostFeedMutations();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingMediaRef = useRef<PendingMedia[]>([]);
  const [content, setContent] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [pendingMedia, setPendingMedia] = useState<PendingMedia[]>([]);

  useEffect(() => {
    pendingMediaRef.current = pendingMedia;
  }, [pendingMedia]);

  useEffect(() => {
    return () => {
      pendingMediaRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    textareaRef.current?.focus();
  }, [isExpanded]);

  const displayName = identity?.displayName || identity?.email || t("common:app.traveler");
  const hasDraft = content.trim().length > 0 || pendingMedia.length > 0;

  const handlePickMedia = () => {
    setIsExpanded(true);
    fileInputRef.current?.click();
  };

  const handleMediaChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    setPendingMedia((current) => [
      ...current,
      ...files.slice(0, Math.max(0, 4 - current.length)).map((file) => ({
        file,
        id: `${file.name}-${file.size}-${Date.now()}`,
        previewUrl: URL.createObjectURL(file)
      }))
    ]);

    event.target.value = "";
  };

  const handleRemoveMedia = (mediaId: string) => {
    setPendingMedia((current) => {
      const next = current.filter((item) => item.id !== mediaId);
      const removed = current.find((item) => item.id === mediaId);
      if (removed) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      return next;
    });
  };

  const handleResetComposer = () => {
    pendingMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPendingMedia([]);
    setContent("");
    setIsExpanded(false);
  };

  const handleSubmit = async () => {
    try {
      await createFeedPostMutation.mutateAsync({
        content,
        files: pendingMedia.map((item) => item.file)
      });
      handleResetComposer();
      toast.success(t("errors:postLive"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors:couldNotPublishPost"));
    }
  };

  return (
    <section className="border-b border-border/60 px-4 py-3 md:px-5">
      <div className="flex items-start gap-3">
        <Link
          to={getProfilePath(identity?.id, identity?.id)}
          className={cn("shrink-0 transition-transform hover:scale-[1.02]", isExpanded && "pt-0.5")}
        >
          <UserAvatar avatarUrl={identity?.avatarUrl} name={displayName} fallbackSeed={identity?.id} className="h-10 w-10 text-sm" />
        </Link>

        <div className="min-w-0 flex-1">
          {!isExpanded ? (
            <div className="flex items-center gap-3 py-1">
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="min-w-0 flex-1 text-left text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Start a thread...
              </button>
              <span className="inline-flex h-8 min-w-[72px] items-center justify-center rounded-full bg-foreground/8 px-4 text-sm font-semibold text-muted-foreground">
                Post
              </span>
            </div>
          ) : (
            <div className="space-y-4 pb-1">
              <div className="space-y-1">
                <Link
                  to={getProfilePath(identity?.id, identity?.id)}
                  className="text-sm font-semibold text-foreground transition-colors hover:text-foreground/85"
                >
                  {displayName}
                </Link>
              </div>

              <Textarea
                ref={textareaRef}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={3}
                placeholder="Start a thread..."
                className="min-h-[86px] resize-none rounded-none border-0 bg-transparent px-0 py-0 text-[15px] leading-7 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
              />

              {pendingMedia.length > 0 && (
                <div className={cn("grid gap-2", pendingMedia.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
                  {pendingMedia.map((item) => (
                    <div
                      key={item.id}
                      className="relative overflow-hidden rounded-[1.1rem] border border-border/60 bg-muted/20"
                    >
                      <img
                        src={item.previewUrl}
                        alt=""
                        className={cn("w-full object-cover", pendingMedia.length === 1 ? "h-72" : "h-40")}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/70 text-foreground transition-colors hover:bg-background"
                        onClick={() => handleRemoveMedia(item.id)}
                        aria-label="Remove attachment"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 text-muted-foreground">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleMediaChange}
                />
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={handlePickMedia}
                  disabled={createFeedPostMutation.isPending || pendingMedia.length >= 4}
                  aria-label="Add photo"
                >
                  <ImagePlus className="h-4 w-4" />
                </button>
                <span className="text-xs text-muted-foreground">
                  {pendingMedia.length > 0 ? `${pendingMedia.length}/4 photos attached` : "Add a photo"}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
                <p className="text-sm text-muted-foreground">Anyone on this trip can reply</p>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 rounded-full px-4"
                    onClick={handleResetComposer}
                    disabled={createFeedPostMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="h-9 min-w-[78px] rounded-full bg-foreground px-5 text-background shadow-none hover:bg-foreground/90 disabled:bg-foreground/10 disabled:text-muted-foreground"
                    onClick={handleSubmit}
                    disabled={createFeedPostMutation.isPending || !hasDraft}
                  >
                    {createFeedPostMutation.isPending ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <SendHorizontal className="mr-2 h-4 w-4" />
                        Post
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
