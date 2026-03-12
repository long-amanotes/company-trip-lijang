import {
  ArrowUpRight,
  BellRing,
  Heart,
  Image as ImageIcon,
  LoaderCircle,
  MessageCircle,
  Pin,
  Reply,
  SendHorizontal
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { trackAnnouncementOpened, trackContentOpen } from "@/analytics/analytics-service";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { getPostPath } from "@/lib/post-paths";
import { getProfilePath } from "@/lib/profile-paths";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { RichTextDocumentView } from "@/components/common/rich-text-document";
import { AnnouncementContentBlock } from "@/modules/posts/components/AnnouncementContentBlock";
import { PostLightbox } from "@/modules/posts/components/PostLightbox";
import { usePostComments, usePostFeedMutations } from "@/modules/posts/hooks/usePosts";
import type { FeedPost, PostCommentItem } from "@/modules/posts/types/post.types";
import type { AppIdentity } from "@/types/app";

type ThreadComment = PostCommentItem & {
  replies: PostCommentItem[];
};

function formatRelativeTime(value: string | null, fallbackValue: string) {
  const timestamp = value ?? fallbackValue;
  const date = new Date(timestamp);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `${Math.max(minutes, 1)}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
}

function buildCommentThreads(comments: PostCommentItem[]) {
  const repliesByParent = new Map<string, PostCommentItem[]>();

  comments.forEach((comment) => {
    if (!comment.parent_comment_id) {
      return;
    }

    const existingReplies = repliesByParent.get(comment.parent_comment_id) ?? [];
    existingReplies.push(comment);
    repliesByParent.set(comment.parent_comment_id, existingReplies);
  });

  return comments
    .filter((comment) => !comment.parent_comment_id)
    .map(
      (comment): ThreadComment => ({
        ...comment,
        replies: repliesByParent.get(comment.id) ?? []
      })
    );
}

function formatEngagementLine(commentCount: number, reactionCount: number) {
  const parts: string[] = [];

  if (commentCount > 0) {
    parts.push(`${commentCount} ${commentCount === 1 ? "reply" : "replies"}`);
  }

  if (reactionCount > 0) {
    parts.push(`${reactionCount} ${reactionCount === 1 ? "like" : "likes"}`);
  }

  return parts.join(" · ");
}

function Avatar({
  avatarUrl,
  name,
  fallbackSeed,
  size = "md"
}: {
  avatarUrl: string | null | undefined;
  name: string;
  fallbackSeed?: string | null;
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return <UserAvatar avatarUrl={avatarUrl} name={name} fallbackSeed={fallbackSeed} className={sizeClass} />;
}

function PostTypeLabel({ post }: { post: FeedPost }) {
  if (post.postType === "announcement") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.08] px-2.5 py-1 typography-label font-semibold uppercase tracking-[0.16em] text-primary">
        <Pin className="h-3 w-3" />
        {post.isPinned ? "Pinned announcement" : "Announcement"}
      </span>
    );
  }

  if (post.postType === "photo") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/70 px-2.5 py-1 typography-label font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <ImageIcon className="h-3 w-3" />
        Photo update
      </span>
    );
  }

  return null;
}

function PostMediaGrid({ post, onOpen }: { post: FeedPost; onOpen: (index: number) => void }) {
  if (post.media.length === 0) {
    return null;
  }

  if (post.media.length === 1) {
    return (
      <button type="button" className="overflow-hidden rounded-[1.5rem]" onClick={() => onOpen(0)}>
        <img
          src={post.media[0].media_url}
          alt=""
          className="h-80 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
        />
      </button>
    );
  }

  const previewMedia = post.media.slice(0, 4);

  return (
    <div className="grid grid-cols-2 gap-2">
      {previewMedia.map((item, index) => (
        <button
          key={item.id}
          type="button"
          className="relative overflow-hidden rounded-[1.25rem]"
          onClick={() => onOpen(index)}
        >
          <img
            src={item.media_url}
            alt=""
            className="h-40 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
          {index === previewMedia.length - 1 && post.media.length > previewMedia.length && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/45 text-xl font-semibold text-foreground">
              +{post.media.length - previewMedia.length}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

function CommentComposer({
  autoFocus = false,
  disabled = false,
  onCancel,
  onSubmit,
  placeholder,
  submitLabel,
  value,
  onChange
}: {
  autoFocus?: boolean;
  disabled?: boolean;
  onCancel?: () => void;
  onSubmit: () => void;
  placeholder: string;
  submitLabel: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="rounded-[1.1rem] border border-border/60 bg-muted/20 px-4 py-3">
      <Textarea
        autoFocus={autoFocus}
        rows={2}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-[74px] resize-none rounded-none border-0 bg-transparent px-0 py-0 text-sm leading-6 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
      />
      <div className="mt-3 flex items-center justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="rounded-full">
            Cancel
          </Button>
        )}
        <Button type="button" size="sm" onClick={onSubmit} disabled={disabled || !value.trim()} className="rounded-full">
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

function ThreadedComments({
  comments,
  loading,
  onReply,
  replyingToCommentId,
  replyDraft,
  setReplyDraft,
  submitReply,
  submitPending
}: {
  comments: PostCommentItem[];
  loading: boolean;
  onReply: (commentId: string) => void;
  replyingToCommentId: string | null;
  replyDraft: string;
  setReplyDraft: (value: string) => void;
  submitReply: () => void;
  submitPending: boolean;
}) {
  const threads = useMemo(() => buildCommentThreads(comments), [comments]);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="flex gap-3">
            <div className="h-8 w-8 rounded-full bg-accent/80" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-24 rounded-full bg-accent/80" />
              <div className="h-4 w-full rounded-full bg-accent/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (threads.length === 0) {
    return <p className="text-sm text-muted-foreground">No replies yet. Start the thread.</p>;
  }

  return (
    <div className="space-y-5">
      {threads.map((comment) => (
        <div key={comment.id} className="flex items-start gap-3">
          <div className="flex w-8 shrink-0 flex-col items-center">
            <Link to={getProfilePath(comment.author.id)} className="transition-transform hover:scale-[1.03]">
              <Avatar avatarUrl={comment.author.avatarUrl} name={comment.author.name} fallbackSeed={comment.author.id} size="sm" />
            </Link>
            {comment.replies.length > 0 && <div className="mt-2 w-px flex-1 bg-accent/80" />}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link to={getProfilePath(comment.author.id)} className="font-semibold text-foreground transition-colors hover:text-foreground/85">
                  {comment.author.name}
                </Link>
                <span className="text-muted-foreground/80">·</span>
                <span className="text-muted-foreground">{formatRelativeTime(comment.created_at, comment.created_at)}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/85">{comment.content}</p>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => onReply(comment.id)}
            >
              <Reply className="h-3.5 w-3.5" />
              Reply
            </button>

            {replyingToCommentId === comment.id && (
              <CommentComposer
                autoFocus
                disabled={submitPending}
                onCancel={() => onReply("")}
                onSubmit={submitReply}
                placeholder={`Reply to ${comment.author.name}...`}
                submitLabel={submitPending ? "Replying..." : "Reply"}
                value={replyDraft}
                onChange={setReplyDraft}
              />
            )}

            {comment.replies.length > 0 && (
              <div className="space-y-4 border-l border-border/60 pl-4">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="flex items-start gap-3">
                    <Link to={getProfilePath(reply.author.id)} className="transition-transform hover:scale-[1.03]">
                      <Avatar avatarUrl={reply.author.avatarUrl} name={reply.author.name} fallbackSeed={reply.author.id} size="sm" />
                    </Link>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <Link to={getProfilePath(reply.author.id)} className="font-semibold text-foreground transition-colors hover:text-foreground/85">
                          {reply.author.name}
                        </Link>
                        <span className="text-muted-foreground/80">·</span>
                        <span className="text-muted-foreground">{formatRelativeTime(reply.created_at, reply.created_at)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/85">{reply.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function ActionButton({
  active = false,
  children,
  count,
  disabled = false,
  label,
  onClick
}: {
  active?: boolean;
  children: React.ReactNode;
  count?: number;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
        active && "text-foreground"
      )}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
      {count && count > 0 ? <span className="text-xs">{count}</span> : null}
    </button>
  );
}

function ActionLink({
  children,
  label,
  onClick,
  to
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  to: string;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {children}
    </Link>
  );
}

export function PostCard({
  post,
  interactive = true,
  detailMode = false
}: {
  post: FeedPost;
  interactive?: boolean;
  detailMode?: boolean;
}) {
  const { t } = useTranslation("errors");
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { createCommentMutation, toggleLikeMutation } = usePostFeedMutations();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(detailMode);
  const [commentDraft, setCommentDraft] = useState("");
  const [replyDraft, setReplyDraft] = useState("");
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [liked, setLiked] = useState(post.viewerHasLiked);
  const [reactionCount, setReactionCount] = useState(post.reactionCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);

  const commentsQuery = usePostComments(post.id, commentsOpen);
  const relativeTime = useMemo(
    () => formatRelativeTime(post.publishedAt, post.createdAt),
    [post.createdAt, post.publishedAt]
  );

  useEffect(() => {
    setLiked(post.viewerHasLiked);
    setReactionCount(post.reactionCount);
    setCommentCount(post.commentCount);
  }, [post.commentCount, post.reactionCount, post.viewerHasLiked]);

  useEffect(() => {
    if (detailMode) {
      setCommentsOpen(true);
    }
  }, [detailMode, post.id]);

  const postPath = getPostPath(post.id);
  const shareUrl =
    typeof window === "undefined"
      ? postPath
      : `${window.location.origin}${postPath}`;

  const engagementLine = formatEngagementLine(commentCount, reactionCount);
  const isOwnPost = identity?.id === post.authorId;
  const viewerName = identity?.displayName || identity?.email || "Traveler";
  const viewerAvatarUrl = identity?.avatarUrl;

  const handleToggleLike = async () => {
    if (!interactive) {
      return;
    }

    const nextLiked = !liked;
    setLiked(nextLiked);
    setReactionCount((current) => Math.max(0, current + (nextLiked ? 1 : -1)));

    try {
      await toggleLikeMutation.mutateAsync({
        postId: post.id,
        shouldLike: nextLiked
      });
    } catch (error) {
      setLiked(!nextLiked);
      setReactionCount((current) => Math.max(0, current + (nextLiked ? -1 : 1)));
      toast.error(error instanceof Error ? error.message : t("couldNotUpdateLike"));
    }
  };

  const handleCreateComment = async (parentCommentId: string | null) => {
    if (!interactive) {
      return;
    }

    const draft = parentCommentId ? replyDraft : commentDraft;
    if (!draft.trim()) {
      return;
    }

    try {
      await createCommentMutation.mutateAsync({
        content: draft,
        parentCommentId,
        postId: post.id
      });

      setCommentCount((current) => current + 1);
      if (parentCommentId) {
        setReplyDraft("");
        setReplyingToCommentId(null);
      } else {
        setCommentDraft("");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("couldNotSendComment"));
    }
  };

  const handleShare = async () => {
    if (!interactive) {
      return;
    }

    try {
      if (navigator.share) {
        await navigator.share({
          text: post.title || post.content,
          title: post.title || "Lijiang Trip update",
          url: shareUrl
        });
        return;
      }

      await navigator.clipboard.writeText(shareUrl);
      toast.success(t("postLinkCopied"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("couldNotSharePost"));
    }
  };

  const toggleComments = () => {
    if (!interactive) {
      return;
    }

    if (detailMode) {
      setCommentsOpen(true);
      return;
    }

    setCommentsOpen((current) => !current);
    if (commentsOpen) {
      setReplyingToCommentId(null);
      setReplyDraft("");
    }
  };

  const openReplyComposer = (commentId: string) => {
    if (!interactive) {
      return;
    }

    if (!commentId) {
      setReplyingToCommentId(null);
      setReplyDraft("");
      return;
    }

    setCommentsOpen(true);
    setReplyingToCommentId(commentId);
  };

  if (post.postType === "system") {
    return (
      <article id={`post-${post.id}`} className="border-b border-border/60 px-4 py-4 last:border-b-0 md:px-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <BellRing className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-foreground">Trip system</span>
              <span className="text-muted-foreground/80">·</span>
              <span className="text-muted-foreground">{relativeTime}</span>
            </div>
            <RichTextDocumentView
              className="text-sm leading-6 text-foreground/85"
              document={post.contentRichText}
              fallback={post.title || post.content}
            />
          </div>
        </div>
      </article>
    );
  }

  const articleClasses = cn(
    detailMode
      ? "overflow-hidden rounded-[1.75rem] border border-border/60 bg-card"
      : "border-b border-border/60 px-4 py-4 last:border-b-0 md:px-5"
  );

  const articleBodyClasses = cn("flex items-start gap-3", detailMode && "px-4 py-4 md:px-5");
  const handleAnnouncementOpen = () => {
    if (post.postType === "announcement") {
      void trackAnnouncementOpened(post.id, detailMode ? "announcement_detail" : "announcement_card");
    }

    if (!detailMode) {
      void trackContentOpen({
        clickTarget: post.postType === "announcement" ? "announcement_thread_open" : "post_thread_open",
        contentId: post.id,
        contentKind: post.postType === "announcement" ? "announcement" : "post",
        ctaName: detailMode ? "detail_view" : "feed_thread_open",
      });
    }
  };
  const contentBlock = (
    post.postType === "announcement" ? (
      <AnnouncementContentBlock post={post} dense={!detailMode} />
    ) : (
      <div className="space-y-2">
        {post.title && <h3 className="whitespace-pre-wrap text-[15px] font-semibold text-foreground">{post.title}</h3>}
        <RichTextDocumentView
          className="text-[15px] leading-7 text-foreground/90"
          document={post.contentRichText}
          fallback={post.content}
        />
      </div>
    )
  );

  return (
    <>
      <article id={`post-${post.id}`} className={articleClasses}>
        <div className={articleBodyClasses}>
          <div className="flex w-10 shrink-0 flex-col items-center">
            <Link to={getProfilePath(post.author.id, identity?.id)} className="transition-transform hover:scale-[1.02]">
              <Avatar avatarUrl={post.author.avatarUrl} name={post.author.name} fallbackSeed={post.author.id} />
            </Link>
            {(post.media.length > 0 || commentsOpen) && <div className="mt-2 w-px flex-1 bg-border/80" />}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Link to={getProfilePath(post.author.id, identity?.id)} className="font-semibold text-foreground transition-colors hover:text-foreground/85">
                    {post.author.name}
                  </Link>
                  {isOwnPost && <span className="text-muted-foreground">you</span>}
                  <span className="text-muted-foreground/80">·</span>
                  {detailMode ? (
                    <span className="text-muted-foreground">{relativeTime}</span>
                  ) : (
                    <Link to={postPath} className="text-muted-foreground transition-colors hover:text-foreground" onClick={handleAnnouncementOpen}>
                      {relativeTime}
                    </Link>
                  )}
                </div>
                <PostTypeLabel post={post} />
              </div>
            </div>

            {detailMode ? contentBlock : post.postType === "announcement" ? (
              <div>{contentBlock}</div>
            ) : (
              <Link to={postPath} className="block transition-opacity hover:opacity-95" onClick={handleAnnouncementOpen}>
                {contentBlock}
              </Link>
            )}

            {post.media.length > 0 && <PostMediaGrid post={post} onOpen={setLightboxIndex} />}

            <div className="flex items-center gap-1">
              <ActionButton
                label={liked ? "Unlike post" : "Like post"}
                onClick={handleToggleLike}
                active={liked}
                count={reactionCount}
                disabled={!interactive || toggleLikeMutation.isPending}
              >
                {toggleLikeMutation.isPending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Heart className={cn("h-4 w-4", liked && "fill-current")} />
                )}
              </ActionButton>

              <ActionButton label="Reply to post" onClick={toggleComments} count={commentCount} disabled={!interactive}>
                <MessageCircle className="h-4 w-4" />
              </ActionButton>

              {!detailMode && (
                <ActionLink label="Open thread" to={postPath} onClick={handleAnnouncementOpen}>
                  <ArrowUpRight className="h-4 w-4" />
                  <span className="text-xs">Thread</span>
                </ActionLink>
              )}

              <ActionButton label="Share post" onClick={handleShare} disabled={!interactive}>
                <SendHorizontal className="h-4 w-4" />
              </ActionButton>
            </div>

            {engagementLine &&
              (detailMode ? (
                <p className="text-sm text-muted-foreground">{engagementLine}</p>
              ) : (
                <Link
                  to={postPath}
                  className="inline-flex text-sm text-muted-foreground transition-colors hover:text-foreground"
                  onClick={handleAnnouncementOpen}
                >
                  {engagementLine}
                </Link>
              ))}

            {interactive && commentsOpen && (
              <div className="space-y-4 border-t border-border/60 pt-4">
                <div className="flex items-start gap-3">
                  <Avatar avatarUrl={viewerAvatarUrl} name={viewerName} fallbackSeed={identity?.id} size="sm" />
                  <div className="min-w-0 flex-1">
                    <CommentComposer
                      disabled={createCommentMutation.isPending}
                      onSubmit={() => handleCreateComment(null)}
                      placeholder="Reply to this thread..."
                      submitLabel={createCommentMutation.isPending ? "Sending..." : "Reply"}
                      value={commentDraft}
                      onChange={setCommentDraft}
                    />
                  </div>
                </div>

                <ThreadedComments
                  comments={commentsQuery.data ?? []}
                  loading={commentsQuery.isLoading}
                  onReply={openReplyComposer}
                  replyingToCommentId={replyingToCommentId}
                  replyDraft={replyDraft}
                  setReplyDraft={setReplyDraft}
                  submitReply={() => handleCreateComment(replyingToCommentId)}
                  submitPending={createCommentMutation.isPending}
                />
              </div>
            )}
          </div>
        </div>
      </article>

      <PostLightbox
        images={post.media}
        currentIndex={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
