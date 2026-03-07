import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Reply, Shield } from "lucide-react";
import { useReplies, useReplyMutations, useUserIsAdmin, type QaReply } from "@/hooks/useQnA";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useUserRole } from "@/hooks/useUserRole";
import { formatDistanceToNow } from "date-fns";

function ReplyItem({ reply, questionId, depth }: { reply: QaReply; questionId: string; depth: number }) {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { data: authorIsAdmin } = useUserIsAdmin(reply.author_id);
  const { create, remove } = useReplyMutations();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const canDelete = user?.id === reply.author_id || isAdmin;
  const displayName = reply.profiles?.display_name || "Unknown";

  const handleReply = () => {
    if (!replyContent.trim()) return;
    create.mutate(
      { content: replyContent.trim(), question_id: questionId, parent_reply_id: reply.id },
      { onSuccess: () => { setReplyContent(""); setShowReplyForm(false); } }
    );
  };

  return (
    <div className={depth === 0 ? "ml-0" : "ml-6 border-l-2 border-border pl-4"}>
      <div className="py-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{displayName}</span>
          {authorIsAdmin && <Shield className="h-3 w-3 text-primary" />}
          <span>·</span>
          <span>{formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}</span>
          {canDelete && (
            <button
              onClick={() => remove.mutate({ id: reply.id, question_id: questionId })}
              className="ml-auto text-destructive/60 hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
        <p className="text-sm mt-1">{reply.content}</p>
        {depth === 0 && (
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-1"
          >
            <Reply className="h-3 w-3" /> Reply
          </button>
        )}
        {showReplyForm && (
          <div className="mt-2 flex gap-2">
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
      </div>
    </div>
  );
}

export function ReplyThread({ questionId }: { questionId: string }) {
  const { data: replies = [] } = useReplies(questionId);

  // Build tree: top-level replies + children
  const topLevel = replies.filter((r) => !r.parent_reply_id);
  const children = (parentId: string) => replies.filter((r) => r.parent_reply_id === parentId);

  return (
    <div className="space-y-1 mt-2">
      {topLevel.map((reply) => (
        <div key={reply.id}>
          <ReplyItem reply={reply} questionId={questionId} depth={0} />
          {children(reply.id).map((child) => (
            <ReplyItem key={child.id} reply={child} questionId={questionId} depth={1} />
          ))}
        </div>
      ))}
    </div>
  );
}
