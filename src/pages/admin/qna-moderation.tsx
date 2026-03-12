import { useTable } from "@refinedev/core";

import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminQnaModerationPage() {
  const { tableQuery } = useTable({
    resource: "qa_questions"
  });

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>Q&A Moderation</CardTitle>
          <CardDescription>Reveal anonymous identity, delete inappropriate items, pin important questions, create polls.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-foreground">
          <p>Questions loaded: {tableQuery.data?.data?.length ?? 0}</p>
          <Badge variant="secondary">🛡️ Admin badge enabled</Badge>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
