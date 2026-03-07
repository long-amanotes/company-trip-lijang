import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, BarChart3 } from "lucide-react";
import { usePollMutations } from "@/hooks/useQnA";
import { toast } from "sonner";

export function PollForm() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const { create } = usePollMutations();

  const addOption = () => {
    if (options.length < 6) setOptions([...options, ""]);
  };

  const removeOption = (i: number) => {
    if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i));
  };

  const setOption = (i: number, val: string) => {
    const next = [...options];
    next[i] = val;
    setOptions(next);
  };

  const handleSubmit = () => {
    const q = question.trim();
    const opts = options.map((o) => o.trim()).filter(Boolean);
    if (!q || opts.length < 2) {
      toast.error("Need a question and at least 2 options");
      return;
    }
    create.mutate(
      { question: q, options: opts },
      {
        onSuccess: () => {
          setQuestion("");
          setOptions(["", ""]);
          toast.success("Poll created!");
        },
        onError: () => toast.error("Failed to create poll"),
      }
    );
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <BarChart3 className="h-4 w-4 text-primary" /> Create Poll
      </div>
      <Input placeholder="Poll question" value={question} onChange={(e) => setQuestion(e.target.value)} />
      <div className="space-y-2">
        {options.map((opt, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder={`Option ${i + 1}`}
              value={opt}
              onChange={(e) => setOption(i, e.target.value)}
            />
            {options.length > 2 && (
              <Button variant="ghost" size="icon" onClick={() => removeOption(i)}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={addOption} disabled={options.length >= 6}>
          <Plus className="h-4 w-4 mr-1" /> Add option
        </Button>
        <Button size="sm" onClick={handleSubmit} disabled={create.isPending}>
          Create Poll
        </Button>
      </div>
    </div>
  );
}
