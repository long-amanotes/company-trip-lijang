import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PostFormValues } from "@/modules/posts/types/post.types";

interface AdminPostFormProps {
  value: PostFormValues;
  onChange: (nextValue: PostFormValues) => void;
  onSubmit: () => void;
  onDelete: () => void;
  canDelete: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  errorMessage: string | null;
}

export function AdminPostForm({
  value,
  onChange,
  onSubmit,
  onDelete,
  canDelete,
  isSaving,
  isDeleting,
  errorMessage
}: AdminPostFormProps) {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle>{value.id ? "Edit Post" : "Create Post"}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Post type</span>
            <select
              className="h-10 rounded-xl border border-slate-300 bg-white/80 px-3 text-sm text-slate-900"
              value={value.postType}
              onChange={(event) => onChange({ ...value, postType: event.target.value as PostFormValues["postType"], isPinned: event.target.value === "announcement" ? value.isPinned : false })}
            >
              <option value="normal">Normal</option>
              <option value="announcement">Announcement</option>
              <option value="system">System</option>
              <option value="photo">Photo</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Status</span>
            <select
              className="h-10 rounded-xl border border-slate-300 bg-white/80 px-3 text-sm text-slate-900"
              value={value.status}
              onChange={(event) => onChange({ ...value, status: event.target.value as PostFormValues["status"] })}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700">Title</span>
          <Input value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} placeholder="Optional title" />
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700">Content</span>
          <Textarea
            rows={6}
            value={value.content}
            onChange={(event) => onChange({ ...value, content: event.target.value })}
            placeholder="Write the post body"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Visibility</span>
            <select
              className="h-10 rounded-xl border border-slate-300 bg-white/80 px-3 text-sm text-slate-900"
              value={value.visibility}
              onChange={(event) => onChange({ ...value, visibility: event.target.value as PostFormValues["visibility"] })}
            >
              <option value="authenticated">Authenticated</option>
              <option value="admin">Admin only</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Published at</span>
            <Input
              type="datetime-local"
              value={value.publishedAt}
              onChange={(event) => onChange({ ...value, publishedAt: event.target.value })}
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-end">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.postType === "announcement" ? value.isPinned : false}
              disabled={value.postType !== "announcement"}
              onChange={(event) => onChange({ ...value, isPinned: event.target.checked })}
            />
            <span className="font-medium text-slate-700">Pin announcement</span>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Pin priority</span>
            <Input
              type="number"
              min={0}
              value={value.pinPriority}
              disabled={value.postType !== "announcement" || !value.isPinned}
              onChange={(event) => onChange({ ...value, pinPriority: Number(event.target.value || 0) })}
            />
          </label>
        </div>

        {errorMessage && <p className="text-sm text-rose-700">{errorMessage}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onDelete} disabled={!canDelete || isDeleting}>
            {isDeleting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
            Delete
          </Button>
          <Button size="sm" onClick={onSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {value.id ? "Save Changes" : "Create Post"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
