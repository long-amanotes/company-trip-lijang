import { ImagePlus, LoaderCircle, SendHorizontal, Sparkles, X } from "lucide-react";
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
  const pendingMediaRef = useRef<PendingMedia[]>([]);
  const [content, setContent] = useState("");
  const [pendingMedia, setPendingMedia] = useState<PendingMedia[]>([]);

  useEffect(() => {
    pendingMediaRef.current = pendingMedia;
  }, [pendingMedia]);

  useEffect(() => {
    return () => {
      pendingMediaRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const displayName = identity?.displayName || identity?.email || t("common:app.traveler");

  const handlePickMedia = () => {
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

  const handleSubmit = async () => {
    try {
      await createFeedPostMutation.mutateAsync({
        content,
        files: pendingMedia.map((item) => item.file)
      });
      pendingMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setPendingMedia([]);
      setContent("");
      toast.success(t("errors:postLive"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors:couldNotPublishPost"));
    }
  };

  return (
    <section className="px-5 py-5 md:px-6">
      <div className="flex items-start gap-3">
        <Link to={getProfilePath(identity?.id, identity?.id)} className="shrink-0 transition-transform hover:scale-[1.02]">
          <UserAvatar avatarUrl={identity?.avatarUrl} name={displayName} fallbackSeed={identity?.id} className="h-11 w-11 text-sm" />
        </Link>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link to={getProfilePath(identity?.id, identity?.id)} className="text-base font-semibold text-foreground transition-colors hover:text-foreground/85">
                {displayName}
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-card/70 px-2.5 py-1 typography-label uppercase tracking-[0.16em] text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                Trip feed
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Drop a quick update, a photo, or a route note for everyone here.</p>
          </div>

          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={4}
            placeholder="Start a thread..."
            className="min-h-[108px] resize-none border-0 bg-transparent px-0 py-0 text-base leading-7 text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
          />

          {pendingMedia.length > 0 && (
            <div className={cn("grid gap-2", pendingMedia.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
              {pendingMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-[1.5rem] border border-border/60 bg-card/70"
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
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
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground/90 transition-colors hover:border-border hover:bg-card/80 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handlePickMedia}
                disabled={createFeedPostMutation.isPending || pendingMedia.length >= 4}
              >
                <ImagePlus className="h-4 w-4" />
                Add photo
              </button>
              <span>{pendingMedia.length > 0 ? `${pendingMedia.length}/4 photos attached` : "Anyone on this trip can reply"}</span>
            </div>

            <Button
              type="button"
              className="h-10 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
              onClick={handleSubmit}
              disabled={createFeedPostMutation.isPending || (!content.trim() && pendingMedia.length === 0)}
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
    </section>
  );
}
