import { useQuery } from "@tanstack/react-query";

import { fetchQnaPolls } from "@/modules/qna/lib/qnaApi";
import { qnaKeys } from "@/modules/qna/hooks/qnaKeys";

export function useQnaPolls() {
  return useQuery({
    queryKey: qnaKeys.polls,
    queryFn: fetchQnaPolls,
  });
}
