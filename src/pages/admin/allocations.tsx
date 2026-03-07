import { useForm } from "@refinedev/react-hook-form";

import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AllocationFormValues {
  user_id: string;
  outbound_flight_id: string;
  return_flight_id: string;
  bus_number: string;
  hotel_room_number: string;
}

export function AdminAllocationsPage() {
  const {
    refineCore: { onFinish },
    register,
    handleSubmit
  } = useForm<AllocationFormValues>({
    refineCoreProps: {
      resource: "user_allocations",
      action: "create"
    }
  });

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>Allocations Management</CardTitle>
          <CardDescription>Assign flight_id, bus_number, hotel_room_number.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit((values) => onFinish(values))}>
            <Input placeholder="User ID" {...register("user_id")} />
            <Input placeholder="Outbound Flight ID" {...register("outbound_flight_id")} />
            <Input placeholder="Return Flight ID" {...register("return_flight_id")} />
            <Input placeholder="Bus Number" {...register("bus_number")} />
            <Input placeholder="Hotel Room Number" {...register("hotel_room_number")} />
            <div className="md:col-span-2">
              <Button type="submit">Save Allocation</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
