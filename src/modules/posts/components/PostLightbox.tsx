import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import type { PostMediaRow } from "@/modules/posts/types/post.types";

interface PostLightboxProps {
  images: PostMediaRow[];
  currentIndex: number;
  open: boolean;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function PostLightbox({ images, currentIndex, open, onClose, onNavigate }: PostLightboxProps) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onNavigate((currentIndex + 1) % images.length);
      if (event.key === "ArrowLeft") onNavigate((currentIndex - 1 + images.length) % images.length);
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [currentIndex, images.length, onClose, onNavigate, open]);

  if (!open || images.length === 0) {
    return null;
  }

  const currentImage = images[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 p-4">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close lightbox" onClick={onClose} />

      <div className="relative z-10 flex w-full max-w-5xl items-center gap-3">
        {images.length > 1 && (
          <Button variant="ghost" size="sm" className="h-10 w-10 rounded-full text-foreground" onClick={() => onNavigate((currentIndex - 1 + images.length) % images.length)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}

        <div className="relative flex-1 overflow-hidden rounded-[1.5rem] border border-border bg-background/70 p-2 shadow-2xl">
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-3 top-3 z-10 h-9 w-9 rounded-full text-foreground"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
          <img src={currentImage.media_url} alt="" className="max-h-[78vh] w-full rounded-[1rem] object-contain" />
        </div>

        {images.length > 1 && (
          <Button variant="ghost" size="sm" className="h-10 w-10 rounded-full text-foreground" onClick={() => onNavigate((currentIndex + 1) % images.length)}>
            <ChevronRight className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
