import { useTable } from "@refinedev/core";

import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminFlightsPage() {
  const { tableQuery } = useTable({
    resource: "flights"
  });

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>Flights CRUD</CardTitle>
          <CardDescription>Create, update, and manage flight routes.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-foreground">
          <p>Total fetched flights: {tableQuery.data?.data?.length ?? 0}</p>
          <p>Use refine list/create/edit views for detailed forms in next implementation phase.</p>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
