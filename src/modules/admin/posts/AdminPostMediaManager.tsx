import { Loader2, Upload, X } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PostMediaRow } from "@/modules/posts/types/post.types";

interface AdminPostMediaManagerProps {
  postId?: string;
  media: PostMediaRow[];
  onUpload: (files: File[]) => void;
  onRemove: (mediaId: string, mediaUrl: string) => void;
  onSortChange: (mediaId: string, sortOrder: number) => void;
  isUploading: boolean;
  isMutating: boolean;
}

export function AdminPostMediaManager({
  postId,
  media,
  onUpload,
  onRemove,
  onSortChange,
  isUploading,
  isMutating
}: AdminPostMediaManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle>Media</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files.length > 0) {
                onUpload(files);
              }
              event.target.value = "";
            }}
          />
          <Button size="sm" onClick={() => inputRef.current?.click()} disabled={!postId || isUploading}>
            {isUploading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}
            Upload Images
          </Button>
          {!postId && <p className="text-sm text-muted-foreground">Create the post first, then upload images.</p>}
        </div>

        <div className="grid gap-3">
          {media.map((item) => (
            <div key={item.id} className="grid gap-3 rounded-[1.15rem] border border-border bg-background/78 p-3 md:grid-cols-[96px_1fr_auto] md:items-center">
              <img src={item.thumbnail_url || item.media_url} alt="" className="h-24 w-24 rounded-xl object-cover" />
              <div className="space-y-2">
                <p className="truncate text-sm font-medium text-foreground">{item.media_url}</p>
                <label className="grid max-w-[140px] gap-2 text-sm">
                  <span className="text-muted-foreground/80">Sort order</span>
                  <Input
                    type="number"
                    value={item.sort_order}
                    onChange={(event) => onSortChange(item.id, Number(event.target.value || 0))}
                    disabled={isMutating}
                  />
                </label>
              </div>
              <Button variant="outline" size="sm" onClick={() => onRemove(item.id, item.media_url)} disabled={isMutating}>
                <X className="mr-1 h-4 w-4" />
                Remove
              </Button>
            </div>
          ))}

          {media.length === 0 && <p className="text-sm text-muted-foreground">No media attached yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
