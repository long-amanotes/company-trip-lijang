import { ImagePlus, MapPin, Smile, Video } from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function HubPage() {
  return (
    <PageContainer>
      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-3xl">Social Hub</CardTitle>
              <CardDescription>Mini social network nội bộ cho trip.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea placeholder="Bạn đang nghĩ gì về Lijiang trip?" />
              <div className="flex flex-wrap gap-2 text-sm">
                <Button variant="outline" size="sm"><ImagePlus className="mr-1 h-4 w-4" /> Image</Button>
                <Button variant="outline" size="sm"><Video className="mr-1 h-4 w-4" /> Video</Button>
                <Button variant="outline" size="sm"><MapPin className="mr-1 h-4 w-4" /> Check-in</Button>
                <Button variant="outline" size="sm"><Smile className="mr-1 h-4 w-4" /> Mention</Button>
              </div>
              <p className="text-xs text-muted-foreground">Media upload dùng bucket `social-media`, resumable upload cho file lớn &gt; 6MB.</p>
            </CardContent>
          </Card>

          {[1, 2].map((item) => (
            <Card key={item} className="glass-card border-0">
              <CardHeader>
                <CardTitle className="text-lg">Nguyen Anh • {item}h ago</CardTitle>
                <CardDescription>Check-in tại phố cổ Lijiang với team content.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-foreground">
                <p>Không khí rất đẹp và lạnh nhẹ buổi tối. Recommend jacket mỏng.</p>
                <div className="flex gap-2">
                  <Badge>Like</Badge>
                  <Badge variant="secondary">Love</Badge>
                  <Badge variant="outline">Haha</Badge>
                </div>
                <div className="rounded-lg border bg-background/75 p-3">
                  <p className="font-medium">2-level comments</p>
                  <p className="text-xs text-muted-foreground">Comment → Reply depth max = 2.</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-0 h-fit">
          <CardHeader>
            <CardTitle>Realtime Activity</CardTitle>
            <CardDescription>Feed updates sẽ chạy realtime qua Supabase `postgres_changes`.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-foreground">
            <p>• New post</p>
            <p>• New comment/reply</p>
            <p>• Reaction changes</p>
            <p>• Check-in events</p>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
