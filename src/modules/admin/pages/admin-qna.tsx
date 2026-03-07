import { useState } from "react";
import { PageHeader } from "@/modules/admin/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Pin, Shield } from "lucide-react";
import { useQuestions, usePolls, useQuestionMutations, usePollMutations, useUserIsAdmin } from "@/hooks/useQnA";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

function AdminQuestionRow({ q }: { q: any }) {
  const { remove, togglePin } = useQuestionMutations();
  const { data: authorIsAdmin } = useUserIsAdmin(q.author_id);
  const realName = q.profiles?.display_name || q.profiles?.email || "Unknown";

  return (
    <div className={cn("flex items-start gap-3 p-3 rounded-lg border", q.is_pinned && "border-primary/40 bg-primary/5")}>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <span className="font-medium text-foreground">{realName}</span>
          {authorIsAdmin && <Shield className="h-3 w-3 text-primary" />}
          {q.is_anonymous && <Badge variant="secondary" className="text-[10px]">Anonymous</Badge>}
          <span>·</span>
          <span>{formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}</span>
          <span>· 👍 {q.qa_likes?.length || 0} · 💬 {q.qa_replies?.length || 0}</span>
        </div>
        <p className="text-sm">{q.content}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => togglePin.mutate({ id: q.id, is_pinned: !q.is_pinned })}>
          <Pin className={cn("h-3.5 w-3.5", q.is_pinned && "text-primary")} />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => remove.mutate(q.id)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

const AdminQnA = () => {
  const { data: questions = [], isLoading: qLoading } = useQuestions();
  const { data: polls = [], isLoading: pLoading } = usePolls();
  const { remove: removePoll } = usePollMutations();
  const [tab, setTab] = useState<"questions" | "polls">("questions");

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <PageHeader title="Q&A Moderation" />

      <div className="flex gap-2">
        <Button variant={tab === "questions" ? "default" : "outline"} size="sm" onClick={() => setTab("questions")}>
          Questions ({questions.length})
        </Button>
        <Button variant={tab === "polls" ? "default" : "outline"} size="sm" onClick={() => setTab("polls")}>
          Polls ({polls.length})
        </Button>
      </div>

      {tab === "questions" && (
        <div className="space-y-2">
          {qLoading ? (
            <p className="text-muted-foreground text-center py-8">Loading...</p>
          ) : questions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No questions.</p>
          ) : (
            questions.map((q) => <AdminQuestionRow key={q.id} q={q} />)
          )}
        </div>
      )}

      {tab === "polls" && (
        <div className="space-y-2">
          {pLoading ? (
            <p className="text-muted-foreground text-center py-8">Loading...</p>
          ) : polls.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No polls.</p>
          ) : (
            polls.map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-3 p-3 rounded-lg border">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{p.question}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.qa_poll_options?.length || 0} options · {p.qa_poll_options?.reduce((s, o) => s + (o.qa_poll_votes?.length || 0), 0) || 0} votes
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removePoll.mutate(p.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminQnA;
