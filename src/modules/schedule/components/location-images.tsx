import { useState } from "react";
import { useLocationImages } from "@/modules/schedule/hooks/use-location-images";
import { useScheduleItemImages } from "@/modules/schedule/hooks/use-schedule-images";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageOff } from "lucide-react";
import { ImageLightbox } from "@/modules/schedule/components/image-lightbox";

interface Props {
  location: string | null;
  scheduleItemId?: string | null;
}

export function LocationImages({ location, scheduleItemId }: Props) {
  const { data: uploadedImages, isLoading: loadingUploaded } = useScheduleItemImages(scheduleItemId ?? null);
  const { data: curatedImages, isLoading: loadingCurated } = useLocationImages(location);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const isLoading = loadingUploaded || loadingCurated;

  // Priority: uploaded images first, fall back to curated
  const uploadedUrls = uploadedImages?.map((img) => img.image_url) ?? [];
  const images = uploadedUrls.length > 0 ? uploadedUrls : (curatedImages ?? []);

  if (isLoading) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="flex-shrink-0 w-48 aspect-video rounded-lg" />
        ))}
      </div>
    );
  }

  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground text-sm">
        <ImageOff className="h-4 w-4" />
        <span>No images available</span>
      </div>
    );
  }

  return (
    <>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {images.map((url, i) => (
          <img
            key={i}
            src={url}
            alt={`${location} - ${i + 1}`}
            loading="lazy"
            onClick={() => { setLightboxIndex(i); setLightboxOpen(true); }}
            className="flex-shrink-0 w-48 aspect-video object-cover rounded-lg border border-border hover:scale-105 transition-transform cursor-pointer"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ))}
      </div>
      <ImageLightbox
        images={images}
        initialIndex={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
