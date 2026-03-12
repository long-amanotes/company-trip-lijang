import { useQuery } from "@tanstack/react-query";

import { fetchQnaFeed, fetchQnaQuestionDetail } from "@/modules/qna/lib/qnaApi";
import { qnaKeys } from "@/modules/qna/hooks/qnaKeys";

export function useQnaFeed() {
  return useQuery({
    queryKey: qnaKeys.feed,
    queryFn: fetchQnaFeed,
  });
}

export function useQnaQuestionDetail(questionId: string) {
  return useQuery({
    queryKey: qnaKeys.detail(questionId),
    queryFn: () => fetchQnaQuestionDetail(questionId),
    enabled: Boolean(questionId),
  });
}
