import { useState } from "react";
import { Pin, Trash2, MessageCircle, Shield, ChevronDown, ChevronUp, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LikeChips } from "@/modules/qna/components/like-chips";
import { ReplyThread } from "@/modules/qna/components/reply-thread";
import { useQuestionMutations, useReplyMutations, useUserIsAdmin, type QaQuestion } from "@/hooks/useQnA";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useUserRole } from "@/hooks/useUserRole";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  question: QaQuestion;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { data: authorIsAdmin } = useUserIsAdmin(question.author_id);
  const { remove, togglePin } = useQuestionMutations();
  const { create: createReply } = useReplyMutations();
  const [expanded, setExpanded] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");

  const canDelete = user?.id === question.author_id || isAdmin;
  const displayName = question.is_anonymous ? "Anonymous" : (question.profiles?.display_name || "Unknown");
  const replyCount = question.qa_replies?.length || 0;

  const handleReply = () => {
    if (!replyContent.trim()) return;
    createReply.mutate(
      { content: replyContent.trim(), question_id: question.id },
      { onSuccess: () => { setReplyContent(""); setShowReplyForm(false); setExpanded(true); } }
    );
  };

  return (
    <div className={cn(
      "rounded-xl border bg-card p-4 space-y-3 transition-colors",
      question.is_pinned && "border-primary/40 bg-primary/5"
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {question.is_pinned && <Badge variant="outline" className="text-[10px] gap-1 border-primary/40 text-primary"><Pin className="h-3 w-3" />Pinned</Badge>}
          <span className="font-medium text-foreground">{displayName}</span>
          {authorIsAdmin && !question.is_anonymous && <Shield className="h-3.5 w-3.5 text-primary" />}
          <span>·</span>
          <span>{formatDistanceToNow(new Date(question.created_at), { addSuffix: true })}</span>
        </div>
        <div className="flex items-center gap-1">
          {isAdmin && (
            <button
              onClick={() => togglePin.mutate({ id: question.id, is_pinned: !question.is_pinned })}
              className={cn("text-muted-foreground hover:text-primary", question.is_pinned && "text-primary")}
              title={question.is_pinned ? "Unpin" : "Pin"}
            >
              <Pin className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => remove.mutate(question.id)}
              className="text-muted-foreground hover:text-destructive"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <p className="text-sm leading-relaxed">{question.content}</p>

      {/* Likes + Reply count */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <LikeChips questionId={question.id} likes={question.qa_likes || []} />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Reply className="h-3.5 w-3.5" /> Reply
          </button>
          {replyCount > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {replyCount} {replyCount === 1 ? "reply" : "replies"}
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      {/* Reply form */}
      {showReplyForm && (
        <div className="flex gap-2">
          <Textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply..."
            className="min-h-[60px] text-sm flex-1"
          />
          <Button size="sm" onClick={handleReply} disabled={!replyContent.trim()}>
            Send
          </Button>
        </div>
      )}

      {/* Replies */}
      {expanded && <ReplyThread questionId={question.id} />}
    </div>
  );
}
