import ReactMarkdown from "react-markdown";
import { useTranslation } from "react-i18next";

import { PageContainer } from "@/components/layout/page-container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const guides = [
  {
    slug: "gala-dinner",
    title: "Gala Dinner Instructions",
    markdown: `### Dress code\n- Semi-formal\n- Dark palette preferred\n\n### Check-in\nPlease arrive before **18:30**.`
  },
  {
    slug: "sim-card",
    title: "SIM & Data Guide",
    markdown: `### Recommended setup\n1. Install eSIM before departure\n2. Keep roaming as fallback\n\n### Emergency\nCall hotline if activation fails.`
  },
  {
    slug: "medical",
    title: "Medical Instructions",
    markdown: `### Mandatory\n- Carry personal medicine\n- Submit allergy notes in app\n\n### In case of emergency\nContact Amanotes China support immediately.`
  }
];

export function InfoPage() {
  const { t } = useTranslation("info");
  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="text-3xl">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible>
            {guides.map((guide) => (
              <AccordionItem key={guide.slug} value={guide.slug}>
                <AccordionTrigger>{guide.title}</AccordionTrigger>
                <AccordionContent>
                  <article className="prose prose-slate max-w-none text-sm">
                    <ReactMarkdown>{guide.markdown}</ReactMarkdown>
                  </article>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
