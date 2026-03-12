import { ChevronRight, Heart, MessageCircle, Pin } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfilePath } from "@/lib/profile-paths";
import { getQnaQuestionPath } from "@/lib/qna-paths";
import { cn } from "@/lib/utils";
import { QnaAnonymousAvatar } from "@/modules/qna/components/QnaAnonymousAvatar";
import { formatRelativeTime } from "@/modules/qna/lib/qna-format";
import type {
  QnaAuthor,
  QnaQuestionItem,
  QnaReplyNode,
  QnaReplyPreview,
} from "@/modules/qna/types/qna.types";
import type { AppIdentity } from "@/types/app";

function ReplyComposer({
  identity,
  isPending,
  onCancel,
  onSubmit,
  placeholder,
}: {
  identity: AppIdentity | undefined;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (content: string) => Promise<void>;
  placeholder: string;
}) {
  const { t } = useTranslation("qna");
  const [draft, setDraft] = useState("");

  const handleSubmit = async () => {
    if (!draft.trim()) {
      return;
    }

    await onSubmit(draft);
    setDraft("");
  };

  return (
    <div className="flex items-start gap-3">
      {identity ? (
        <UserAvatar
          avatarUrl={identity.avatarUrl}
          name={identity.displayName ?? identity.email ?? "You"}
          fallbackSeed={identity.id}
          className="h-8 w-8 text-xs"
        />
      ) : (
        <QnaAnonymousAvatar size="sm" />
      )}

      <div className="min-w-0 flex-1 rounded-[1.1rem] border border-border/60 bg-muted/20 px-3 py-3">
        <Textarea
          autoFocus
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          className="min-h-[56px] resize-none rounded-none border-0 bg-transparent px-0 py-0 text-sm leading-6 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
        />

        <div className="mt-3 flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="rounded-full">
            {t("cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={isPending || !draft.trim()}
            className="rounded-full"
          >
            {isPending ? t("sending") : t("reply")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function AuthorLink({
  author,
  isAnonymous,
  label,
  viewerId,
}: {
  author: QnaAuthor;
  isAnonymous: boolean;
  label: string;
  viewerId?: string;
}) {
  if (!author.id || isAnonymous) {
    return <span className="font-semibold text-foreground">{label}</span>;
  }

  return (
    <Link
      to={getProfilePath(author.id, viewerId)}
      className="font-semibold text-foreground transition-colors hover:text-foreground/75"
    >
      {label}
    </Link>
  );
}

function PreviewReply({
  reply,
  viewerId,
}: {
  reply: QnaReplyPreview;
  viewerId?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      {reply.author.id ? (
        <Link to={getProfilePath(reply.author.id, viewerId)} className="shrink-0">
          <UserAvatar
            avatarUrl={reply.author.avatarUrl}
            name={reply.author.displayName}
            fallbackSeed={reply.author.id}
            className="h-8 w-8 text-xs"
          />
        </Link>
      ) : (
        <QnaAnonymousAvatar id={reply.id} size="sm" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <AuthorLink
            author={reply.author}
            isAnonymous={!reply.author.id}
            label={reply.author.displayName}
            viewerId={viewerId}
          />
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">{formatRelativeTime(reply.createdAt)}</span>
        </div>
        <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm leading-6 text-foreground/85">
          {reply.content}
        </p>
      </div>
    </div>
  );
}

function ReplyNodeItem({
  identity,
  isSubmittingReply,
  onSubmitReply,
  reply,
}: {
  identity: AppIdentity | undefined;
  isSubmittingReply: boolean;
  onSubmitReply: (content: string, parentReplyId: string | null, depth: number) => Promise<void>;
  reply: QnaReplyNode;
}) {
  const { t } = useTranslation(["qna", "errors"]);
  const [replying, setReplying] = useState(false);

  const handleSubmit = async (content: string) => {
    try {
      await onSubmitReply(content, reply.id, reply.depth + 1);
      setReplying(false);
    } catch {
      toast.error(t("errors:qnaReplyCreateFailed"));
    }
  };

  return (
    <div className="flex items-start gap-3">
      <div className="flex w-8 shrink-0 flex-col items-center">
        {reply.author.id ? (
          <Link to={getProfilePath(reply.author.id, identity?.id)} className="shrink-0">
            <UserAvatar
              avatarUrl={reply.author.avatarUrl}
              name={reply.author.displayName}
              fallbackSeed={reply.author.id}
              className="h-8 w-8 text-xs"
            />
          </Link>
        ) : (
          <QnaAnonymousAvatar id={reply.id} size="sm" />
        )}
        {(reply.children.length > 0 || replying) && (
          <div className="mt-2 w-px flex-1 bg-border/80" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2 pb-2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <AuthorLink
            author={reply.author}
            isAnonymous={!reply.author.id}
            label={reply.author.displayName}
            viewerId={identity?.id}
          />
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">{formatRelativeTime(reply.createdAt)}</span>
        </div>

        <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/90">
          {reply.content}
        </p>

        {identity && (
          <button
            type="button"
            onClick={() => setReplying((current) => !current)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t("qna:reply")}
          </button>
        )}

        {replying && (
          <ReplyComposer
            identity={identity}
            isPending={isSubmittingReply}
            onCancel={() => setReplying(false)}
            onSubmit={handleSubmit}
            placeholder={t("qna:replyPlaceholder")}
          />
        )}

        {reply.children.length > 0 && (
          <div className="space-y-4 border-l border-border/60 pl-4">
            {reply.children.map((child) => (
              <ReplyNodeItem
                key={child.id}
                identity={identity}
                isSubmittingReply={isSubmittingReply}
                onSubmitReply={onSubmitReply}
                reply={child}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function QnaQuestionCard({
  detailMode = false,
  identity,
  isLikePending = false,
  isSubmittingReply = false,
  onSubmitReply,
  onToggleLike,
  question,
  replies = [],
  repliesLoading = false,
}: {
  detailMode?: boolean;
  identity: AppIdentity | undefined;
  isLikePending?: boolean;
  isSubmittingReply?: boolean;
  onSubmitReply?: (content: string, parentReplyId: string | null, depth: number) => Promise<void>;
  onToggleLike?: () => Promise<unknown>;
  question: QnaQuestionItem;
  replies?: QnaReplyNode[];
  repliesLoading?: boolean;
}) {
  const { t } = useTranslation(["qna", "errors"]);
  const [rootReplyComposerOpen, setRootReplyComposerOpen] = useState(false);
  const threadPath = getQnaQuestionPath(question.id);
  const authorLabel =
    question.isAnonymous || !question.author.id
      ? t("qna:anonymous")
      : question.author.displayName;

  const handleToggleLike = async () => {
    if (!onToggleLike) {
      return;
    }

    try {
      await onToggleLike();
    } catch {
      toast.error(t("errors:qnaLikeUpdateFailed"));
    }
  };

  const handleRootReplySubmit = async (content: string) => {
    if (!onSubmitReply) {
      return;
    }

    try {
      await onSubmitReply(content, null, 0);
      setRootReplyComposerOpen(false);
    } catch {
      toast.error(t("errors:qnaReplyCreateFailed"));
    }
  };

  return (
    <article
      className={cn(
        detailMode
          ? "overflow-hidden rounded-[1.6rem] border border-border/60 bg-card"
          : "border-b border-border/60 px-4 py-4 last:border-b-0 md:px-5"
      )}
    >
      <div className={cn("flex items-start gap-3", detailMode && "px-4 py-4 md:px-5")}>
        <div className="flex w-10 shrink-0 flex-col items-center">
          {question.author.id && !question.isAnonymous ? (
            <Link to={getProfilePath(question.author.id, identity?.id)} className="shrink-0">
              <UserAvatar
                avatarUrl={question.author.avatarUrl}
                name={question.author.displayName}
                fallbackSeed={question.author.id}
                className="h-10 w-10 text-sm"
              />
            </Link>
          ) : (
            <QnaAnonymousAvatar id={question.id} size="md" />
          )}
          {detailMode && (question.replyCount > 0 || rootReplyComposerOpen) && (
            <div className="mt-2 w-px flex-1 bg-border/80" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <AuthorLink
              author={question.author}
              isAnonymous={question.isAnonymous}
              label={authorLabel}
              viewerId={identity?.id}
            />
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">
              {formatRelativeTime(question.createdAt)}
            </span>
            {question.isPinned && (
              <>
                <span className="text-muted-foreground">·</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-foreground/75">
                  <Pin className="h-3 w-3" />
                  {t("qna:pinned")}
                </span>
              </>
            )}
          </div>

          {detailMode ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground">
              {question.content}
            </p>
          ) : (
            <Link to={threadPath} className="block transition-opacity hover:opacity-80">
              <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground">
                {question.content}
              </p>
            </Link>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={!identity?.id || isLikePending}
              className={cn(
                "inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm text-muted-foreground transition-colors",
                identity?.id
                  ? "hover:bg-muted hover:text-foreground"
                  : "cursor-default opacity-70",
                question.viewerHasLiked && "text-foreground"
              )}
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  question.viewerHasLiked && "fill-current"
                )}
              />
              {question.likeCount > 0 && <span>{question.likeCount}</span>}
            </button>

            {detailMode && identity && onSubmitReply ? (
              <button
                type="button"
                onClick={() => setRootReplyComposerOpen((current) => !current)}
                className={cn(
                  "inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  rootReplyComposerOpen && "text-foreground"
                )}
              >
                <MessageCircle className="h-4 w-4" />
                {t("qna:reply")}
              </button>
            ) : (
              <Link
                to={threadPath}
                className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <MessageCircle className="h-4 w-4" />
                {question.replyCount}
              </Link>
            )}

            {!detailMode && (
              <Link
                to={threadPath}
                className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {t("qna:viewThread")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {!detailMode && question.previewReplies.length > 0 && (
            <div className="space-y-3 border-l border-border/60 pl-4">
              {question.previewReplies.map((reply) => (
                <PreviewReply key={reply.id} reply={reply} viewerId={identity?.id} />
              ))}
            </div>
          )}

          {!detailMode && question.replyCount > 0 && (
            <Link
              to={threadPath}
              className="inline-flex text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {question.replyCount} {t("qna:replies")}
            </Link>
          )}
        </div>
      </div>

      {detailMode && (
        <div className="border-t border-border/60 px-4 py-4 md:px-5">
          <div className="space-y-4">
            {identity && rootReplyComposerOpen && onSubmitReply && (
              <ReplyComposer
                identity={identity}
                isPending={isSubmittingReply}
                onCancel={() => setRootReplyComposerOpen(false)}
                onSubmit={handleRootReplySubmit}
                placeholder={t("qna:replyPlaceholder")}
              />
            )}

            {repliesLoading ? (
              <div className="space-y-4">
                {[0, 1].map((item) => (
                  <div key={item} className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-3.5 w-20 rounded-full bg-muted" />
                      <div className="h-3.5 w-full rounded-full bg-muted/80" />
                    </div>
                  </div>
                ))}
              </div>
            ) : replies.length > 0 ? (
              <div className="space-y-4">
                {replies.map((reply) => (
                  <ReplyNodeItem
                    key={reply.id}
                    identity={identity}
                    isSubmittingReply={isSubmittingReply}
                    onSubmitReply={onSubmitReply ?? (async () => undefined)}
                    reply={reply}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("qna:noRepliesYet")}</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
