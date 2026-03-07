import { useForm } from "@refinedev/react-hook-form";

import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ContentFormValues {
  slug: string;
  title: string;
  content_markdown: string;
}

export function AdminContentPage() {
  const {
    refineCore: { onFinish },
    register,
    handleSubmit
  } = useForm<ContentFormValues>({
    refineCoreProps: {
      resource: "content_blocks",
      action: "create"
    }
  });

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle>Content CMS</CardTitle>
          <CardDescription>Edit trip guide content, announcements, pinned banners with Markdown.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3" onSubmit={handleSubmit((values) => onFinish(values))}>
            <Input placeholder="Slug" {...register("slug")} />
            <Input placeholder="Title" {...register("title")} />
            <Textarea placeholder="Markdown content" {...register("content_markdown")} />
            <Button type="submit">Create Content Block</Button>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
