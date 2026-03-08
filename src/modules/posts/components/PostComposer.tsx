import { ImagePlus, LoaderCircle, SendHorizontal, Sparkles, X } from "lucide-react";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { usePostFeedMutations } from "@/modules/posts/hooks/usePosts";
import type { AppIdentity } from "@/types/app";

type PendingMedia = {
  file: File;
  id: string;
  previewUrl: string;
};

function ComposerAvatar({
  avatarUrl,
  name
}: {
  avatarUrl: string | null | undefined;
  name: string;
}) {
  if (avatarUrl) {
    return <img src={avatarUrl} alt="" className="h-11 w-11 rounded-full object-cover ring-1 ring-white/10" />;
  }

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-sm font-semibold text-white ring-1 ring-white/10">
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export function PostComposer() {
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

  const displayName = identity?.displayName || identity?.email || "Traveler";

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
      toast.success("Your post is live.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not publish post.");
    }
  };

  return (
    <section className="px-5 py-5 md:px-6">
      <div className="flex items-start gap-3">
        <ComposerAvatar avatarUrl={identity?.avatarUrl} name={displayName} />

        <div className="min-w-0 flex-1 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="text-[15px] font-semibold text-white">{displayName}</p>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                <Sparkles className="h-3 w-3" />
                Trip feed
              </span>
            </div>
            <p className="text-xs text-slate-500">Drop a quick update, a photo, or a route note for everyone here.</p>
          </div>

          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={4}
            placeholder="Start a thread..."
            className="min-h-[108px] resize-none border-0 bg-transparent px-0 py-0 text-[15px] leading-7 text-white placeholder:text-slate-500 focus-visible:ring-0"
          />

          {pendingMedia.length > 0 && (
            <div className={cn("grid gap-2", pendingMedia.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
              {pendingMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-[1.5rem] border border-white/8 bg-white/[0.03]"
                >
                  <img
                    src={item.previewUrl}
                    alt=""
                    className={cn("w-full object-cover", pendingMedia.length === 1 ? "h-72" : "h-40")}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/70 text-white transition-colors hover:bg-slate-900"
                    onClick={() => handleRemoveMedia(item.id)}
                    aria-label="Remove attachment"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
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
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.04] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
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
              className="h-10 rounded-full bg-white px-5 text-black hover:bg-white/90"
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
