import { useTable } from "@refinedev/core";

import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminSchedulePage() {
  const { tableQuery } = useTable({
    resource: "schedule_items"
  });

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>Schedule Management</CardTitle>
          <CardDescription>Reorder itinerary, upload images, manage location data.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-foreground space-y-2">
          <p>Loaded schedule items: {tableQuery.data?.data?.length ?? 0}</p>
          <p>Supports `schedule_item_images` and fallback `location-images` edge function.</p>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
