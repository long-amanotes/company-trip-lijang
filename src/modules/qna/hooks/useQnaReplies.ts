import { useQuery } from "@tanstack/react-query";

import { fetchQnaReplies } from "@/modules/qna/lib/qnaApi";
import { qnaKeys } from "@/modules/qna/hooks/qnaKeys";

export function useQnaReplies(questionId: string | null) {
  return useQuery({
    queryKey: qnaKeys.replies(questionId ?? "unknown"),
    queryFn: () => fetchQnaReplies(questionId ?? ""),
    enabled: Boolean(questionId),
  });
}
