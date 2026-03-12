export function getQnaQuestionPath(questionId: string | null | undefined) {
  if (!questionId) {
    return "/qna";
  }

  return `/qna/${encodeURIComponent(questionId)}`;
}
