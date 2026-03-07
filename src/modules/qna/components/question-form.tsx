import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Send } from "lucide-react";
import { useQuestionMutations } from "@/hooks/useQnA";
import { toast } from "sonner";

export function QuestionForm() {
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const { create } = useQuestionMutations();

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    create.mutate(
      { content: trimmed, is_anonymous: isAnonymous },
      {
        onSuccess: () => {
          setContent("");
          setIsAnonymous(false);
          toast.success("Question posted!");
        },
        onError: () => toast.error("Failed to post question"),
      }
    );
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <Textarea
        placeholder="Ask a question..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-[80px] resize-none"
      />
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <Checkbox checked={isAnonymous} onCheckedChange={(v) => setIsAnonymous(!!v)} />
          Post anonymously
        </label>
        <Button size="sm" onClick={handleSubmit} disabled={!content.trim() || create.isPending}>
          <Send className="h-4 w-4 mr-1" />
          Send
        </Button>
      </div>
    </div>
  );
}
