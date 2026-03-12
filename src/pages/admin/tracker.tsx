import { useTable } from "@refinedev/core";

import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminTrackerPage() {
  const { tableQuery } = useTable({
    resource: "page_views"
  });

  const rows = tableQuery.data?.data ?? [];

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>User Tracker</CardTitle>
          <CardDescription>Who logged in, page views, most viewed content, submission status.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-foreground">
          <p>Rows fetched: {rows.length}</p>
          <p>Data source: `page_views`</p>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
