import { AnnouncementLinkPreview } from "@/modules/posts/components/AnnouncementLinkPreview";
import { AnnouncementRichText } from "@/modules/posts/components/AnnouncementRichText";
import { extractFirstAnnouncementUrl } from "@/modules/posts/lib/announcement-utils";
import type { FeedPost } from "@/modules/posts/types/post.types";

export function AnnouncementContentBlock({
  dense = false,
  post
}: {
  dense?: boolean;
  post: Pick<FeedPost, "content" | "contentFormat" | "media" | "title">;
}) {
  const previewUrl = post.media.length === 0 ? extractFirstAnnouncementUrl(post.content) : null;

  return (
    <div className="space-y-3 rounded-[1.5rem] border border-primary/20 bg-primary/[0.08] px-4 py-4">
      {post.title && <AnnouncementRichText content={post.title} contentFormat={post.contentFormat} tone="title" />}
      <AnnouncementRichText content={post.content} contentFormat={post.contentFormat} dense={dense} />
      {previewUrl && <AnnouncementLinkPreview url={previewUrl} compact={dense} />}
    </div>
  );
}
