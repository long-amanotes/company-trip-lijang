import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "react-i18next";

import {
  trackExternalLinkClicked,
  trackGuideSectionExpanded,
  trackInfoViewed,
} from "@/analytics/analytics-service";
import { useAnalyticsScrollBuckets, useAnalyticsSectionVisibility } from "@/analytics/analytics-content-tracking";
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

  useAnalyticsScrollBuckets({
    contentId: "info_guides",
    contentKind: "guide",
  });

  useEffect(() => {
    void trackInfoViewed();
  }, []);

  return (
    <PageContainer>
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="text-3xl">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion
            type="single"
            collapsible
            onValueChange={(value) => {
              const guide = guides.find((entry) => entry.slug === value);
              if (!guide) {
                return;
              }

              void trackGuideSectionExpanded(guide.slug, guide.title);
            }}
          >
            {guides.map((guide) => (
              <GuideSection key={guide.slug} guide={guide} />
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </PageContainer>
  );
}

function GuideSection({ guide }: { guide: typeof guides[number] }) {
  const sectionRef = useAnalyticsSectionVisibility({
    contentId: guide.slug,
    contentKind: "guide",
    sectionKey: guide.slug,
  });

  return (
    <AccordionItem value={guide.slug}>
      <AccordionTrigger>{guide.title}</AccordionTrigger>
      <AccordionContent>
        <article ref={sectionRef} className="prose prose-slate max-w-none text-sm">
          <ReactMarkdown
            components={{
              a: ({ href, children, ...props }) => (
                <a
                  {...props}
                  href={href}
                  onClick={() => {
                    if (!href) {
                      return;
                    }

                    void trackExternalLinkClicked(href, guide.slug);
                  }}
                >
                  {children}
                </a>
              ),
            }}
          >
            {guide.markdown}
          </ReactMarkdown>
        </article>
      </AccordionContent>
    </AccordionItem>
  );
}
