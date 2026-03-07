import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QuestionForm } from "@/modules/qna/components/question-form";
import { QuestionCard } from "@/modules/qna/components/question-card";
import { PollCard } from "@/modules/qna/components/poll-card";
import { PollForm } from "@/modules/qna/components/poll-form";
import { useQuestions, usePolls, useQnARealtime } from "@/hooks/useQnA";
import { useUserRole } from "@/hooks/useUserRole";

type SortMode = "most_liked" | "newest" | "oldest";

const QnA = () => {
  const [sort, setSort] = useState<SortMode>("most_liked");
  const { data: questions = [], isLoading: qLoading } = useQuestions();
  const { data: polls = [], isLoading: pLoading } = usePolls();
  const { isAdmin } = useUserRole();

  useQnARealtime();

  const sorted = useMemo(() => {
    const pinned = questions.filter((q) => q.is_pinned);
    const rest = questions.filter((q) => !q.is_pinned);

    const sortFn = (arr: typeof questions) => {
      switch (sort) {
        case "most_liked":
          return [...arr].sort((a, b) => (b.qa_likes?.length || 0) - (a.qa_likes?.length || 0));
        case "newest":
          return [...arr].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        case "oldest":
          return [...arr].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        default:
          return arr;
      }
    };

    return [...sortFn(pinned), ...sortFn(rest)];
  }, [questions, sort]);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-20">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">Q&A</h1>
        <p className="text-sm text-muted-foreground mt-1">Ask questions, vote on topics, and interact with the team.</p>
      </div>

      <Tabs defaultValue="questions">
        <TabsList>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="polls">Polls</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <Select value={sort} onValueChange={(v) => setSort(v as SortMode)}>
              <SelectTrigger className="w-[160px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="most_liked">Most Liked</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <QuestionForm />

          {qLoading ? (
            <div className="text-center text-muted-foreground py-10">Loading questions...</div>
          ) : sorted.length === 0 ? (
            <div className="text-center text-muted-foreground py-10">No questions yet. Be the first to ask!</div>
          ) : (
            <div className="space-y-3">
              {sorted.map((q) => (
                <QuestionCard key={q.id} question={q} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="polls" className="space-y-4 mt-4">
          {isAdmin && <PollForm />}

          {pLoading ? (
            <div className="text-center text-muted-foreground py-10">Loading polls...</div>
          ) : polls.length === 0 ? (
            <div className="text-center text-muted-foreground py-10">No polls yet.</div>
          ) : (
            <div className="space-y-3">
              {polls.map((p) => (
                <PollCard key={p.id} poll={p} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default QnA;
