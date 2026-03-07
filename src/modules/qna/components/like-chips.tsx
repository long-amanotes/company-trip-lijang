import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useLikeMutations } from "@/hooks/useQnA";
import { useAuth } from "@/modules/auth/hooks/use-auth";

interface LikeChipsProps {
  questionId: string;
  likes: { user_id: string; profiles?: { display_name: string | null } | null }[];
}

export function LikeChips({ questionId, likes }: LikeChipsProps) {
  const { user } = useAuth();
  const { toggle } = useLikeMutations();
  const isLiked = likes.some((l) => l.user_id === user?.id);
  const names = likes.map((l) => l.profiles?.display_name || "Someone");
  const visibleNames = names.slice(0, 3);
  const remaining = names.length - 3;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button
        variant={isLiked ? "default" : "outline"}
        size="sm"
        className={cn("h-7 text-xs gap-1", isLiked && "bg-primary/90")}
        onClick={() => toggle.mutate({ questionId, isLiked })}
      >
        <ThumbsUp className="h-3.5 w-3.5" />
        {likes.length}
      </Button>
      {visibleNames.map((name, i) => (
        <span key={i} className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          👍 {name}
        </span>
      ))}
      {remaining > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full cursor-default">
              +{remaining} others
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-xs space-y-0.5">
              {names.slice(3).map((n, i) => (
                <div key={i}>{n}</div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
