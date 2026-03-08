import { BarChart3, MessageSquare, ThumbsUp } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function QnaPage() {
  const { t } = useTranslation("qna");
  return (
    <PageContainer>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-3xl">{t("title")}</CardTitle>
              <CardDescription>{t("title")} — Public/Anonymous, threaded replies, likes & polls realtime.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea placeholder={t("askPlaceholder")} />
              <div className="flex gap-2">
                <Button>{t("submitQuestion")}</Button>
                <Button variant="outline">{t("postAnonymously")}</Button>
              </div>
            </CardContent>
          </Card>

          {[1, 2].map((id) => (
            <Card key={id} className="glass-card border-0">
              <CardHeader>
                <CardTitle className="text-lg">{id === 1 ? "Anonymous" : "Thanh N"}</CardTitle>
                <CardDescription>Có bắt buộc mang passport bản cứng khi check-in khách sạn không?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <div className="rounded-lg border bg-white/70 p-3">
                  <p className="font-medium">Reply level 1</p>
                  <p className="text-xs text-slate-600">Ban tổ chức: Có, vui lòng mang passport gốc.</p>
                </div>
                <div className="rounded-lg border bg-white/60 p-3 ml-4">
                  <p className="font-medium">Reply level 2</p>
                  <p className="text-xs text-slate-600">User: Đã rõ, cảm ơn!</p>
                </div>
                <div className="flex items-center gap-2">
                  <ThumbsUp className="h-4 w-4" />
                  <Badge variant="secondary">12 likes</Badge>
                  <Badge variant="outline">Participant chips</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-0 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Live Poll</CardTitle>
            <CardDescription>Kết quả cập nhật bằng Supabase Realtime.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <p className="font-medium">Bạn muốn workshop tối ngày 2 theo format nào?</p>
            <div className="space-y-2">
              <div className="rounded-lg border bg-white/70 p-2">Open mic Q&A — 51%</div>
              <div className="rounded-lg border bg-white/70 p-2">Mini networking games — 32%</div>
              <div className="rounded-lg border bg-white/70 p-2">AMA với leadership — 17%</div>
            </div>
            <p className="flex items-center gap-2 text-xs"><MessageSquare className="h-4 w-4" /> Synced via `qa_poll_votes` changes feed.</p>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
