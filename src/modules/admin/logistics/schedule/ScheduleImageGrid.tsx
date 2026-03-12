import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";
import type { Database } from "@/types/database";

type ScheduleImage = Database["public"]["Tables"]["schedule_item_images"]["Row"];

interface ScheduleImageGridProps {
  images: ScheduleImage[];
  onUpload: (file: File) => Promise<void>;
  onDelete: (imageId: string, imageUrl: string) => Promise<void>;
}

export function ScheduleImageGrid({ images, onUpload, onDelete }: ScheduleImageGridProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await onUpload(file);
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="typography-label font-semibold uppercase tracking-wider text-muted-foreground">Images</span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1 rounded-md bg-accent/70 px-2 py-1 typography-label text-muted-foreground hover:bg-accent/85 disabled:opacity-50"
        >
          <Upload className="h-3 w-3" />
          {uploading ? "Uploading..." : "Upload"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
      </div>

      {images.length === 0 ? (
        <p className="text-xs text-muted-foreground/80">No images attached</p>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {images.map(img => (
            <div key={img.id} className="group relative">
              <img src={img.image_url} alt="" className="h-20 w-full rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => onDelete(img.id, img.image_url)}
                className="absolute right-1 top-1 rounded-full bg-background/84 p-0.5 text-foreground opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
