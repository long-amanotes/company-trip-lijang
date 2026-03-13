import { ExternalLink, FileStack, MapPinned, Presentation, ScrollText } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import {
  trackExternalLinkClicked,
  trackGuideSectionExpanded,
  trackInfoViewed
} from "@/analytics/analytics-service";
import {
  useAnalyticsScrollBuckets,
  useAnalyticsSectionVisibility
} from "@/analytics/analytics-content-tracking";
import { RichTextDocumentView } from "@/components/common/rich-text-document";
import { PageContainer } from "@/components/layout/page-container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isRichTextDocument } from "@/lib/rich-text";
import { HANDBOOK_RESOURCE_LINKS } from "@/modules/info/lib/handbook";
import { useHandbookContent } from "@/modules/info/hooks/useHandbookContent";

function ResourceButton({
  href,
  label,
  onClick
}: {
  href: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button asChild variant="outline" className="h-auto min-h-14 justify-between px-4 py-3">
      <a href={href} target="_blank" rel="noreferrer" onClick={onClick}>
        {label}
        <ExternalLink className="h-4 w-4" />
      </a>
    </Button>
  );
}

function HandbookSection({
  fallback,
  slug,
  title,
  document
}: {
  document: unknown;
  fallback: string;
  slug: string;
  title: string;
}) {
  const sectionRef = useAnalyticsSectionVisibility({
    contentId: "trip_handbook",
    contentKind: "guide",
    sectionKey: slug
  });

  return (
    <AccordionItem value={slug}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>
        <article ref={sectionRef} className="rounded-[1rem] border border-border/60 bg-background/72 p-4">
          <RichTextDocumentView
            document={isRichTextDocument(document) ? document : null}
            fallback={fallback}
            fallbackMode="markdown"
            className="max-w-none"
          />
        </article>
      </AccordionContent>
    </AccordionItem>
  );
}

export function InfoPage() {
  const { t } = useTranslation("info");
  const handbookQuery = useHandbookContent();
  const handbookBlocks = handbookQuery.data?.blocks ?? [];
  const resources = handbookQuery.data?.resources ?? HANDBOOK_RESOURCE_LINKS;

  useAnalyticsScrollBuckets({
    contentId: "trip_handbook",
    contentKind: "guide"
  });

  useEffect(() => {
    void trackInfoViewed();
  }, []);

  return (
    <PageContainer className="space-y-6">
      <Card className="overflow-hidden border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(246,250,255,0.95)_52%,rgba(255,247,237,0.94))] shadow-[0_30px_80px_rgba(148,163,184,0.18)]">
        <CardHeader className="space-y-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-600">
            <ScrollText className="h-3.5 w-3.5 text-amber-500" />
            {t("label")}
          </div>
          <CardTitle className="text-3xl tracking-tight text-slate-950">{t("title")}</CardTitle>
          <CardDescription className="max-w-3xl text-sm leading-7 text-slate-600">{t("description")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ResourceButton
            href={resources.slidesUrl}
            label={t("resources.slides")}
            onClick={() => {
              void trackExternalLinkClicked(resources.slidesUrl, "trip_handbook");
            }}
          />
          <ResourceButton
            href={resources.tripInfoUrl}
            label={t("resources.tripInfo")}
            onClick={() => {
              void trackExternalLinkClicked(resources.tripInfoUrl, "trip_info");
            }}
          />
          <ResourceButton
            href={resources.teamMapUrl}
            label={t("resources.map")}
            onClick={() => {
              void trackExternalLinkClicked(resources.teamMapUrl, "team_building_map");
            }}
          />
          <ResourceButton
            href={resources.referenceUrl}
            label={t("resources.reference")}
            onClick={() => {
              void trackExternalLinkClicked(resources.referenceUrl, "power_of_unity_reference");
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-background/80 text-foreground shadow-[0_10px_24px_rgba(148,163,184,0.14)]">
              <Presentation className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl">{t("slide.title")}</CardTitle>
              <CardDescription>{t("slide.description")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {handbookQuery.data?.slideEmbedUrl ? (
            <div className="overflow-hidden rounded-[1.4rem] border border-border/70 bg-background/75">
              <div className="aspect-[16/9]">
                <iframe
                  title={t("slide.title")}
                  src={handbookQuery.data.slideEmbedUrl}
                  className="h-full w-full border-0"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          ) : null}

          <Button asChild variant="outline" className="justify-between">
            <a
              href={handbookQuery.data?.slideUrl ?? resources.slidesUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                void trackExternalLinkClicked(handbookQuery.data?.slideUrl ?? resources.slidesUrl, "trip_handbook");
              }}
            >
              {t("slide.cta")}
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/80">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-background/80 text-foreground shadow-[0_10px_24px_rgba(148,163,184,0.14)]">
              <FileStack className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl">{t("sections.title")}</CardTitle>
              <CardDescription>
                {t("sections.description", { count: handbookBlocks.length })}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {handbookQuery.isLoading ? (
            <div className="grid gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-16 rounded-[1rem] border border-border/70 bg-background/72" />
              ))}
            </div>
          ) : handbookBlocks.length === 0 ? (
            <div className="rounded-[1.2rem] border border-dashed border-border/70 bg-background/72 px-5 py-6 text-sm leading-6 text-muted-foreground">
              {t("sections.empty")}
            </div>
          ) : (
            <Accordion
              type="single"
              collapsible
              onValueChange={(value) => {
                const block = handbookBlocks.find((entry) => entry.slug === value);
                if (!block) {
                  return;
                }

                void trackGuideSectionExpanded(block.slug, block.title);
              }}
            >
              {handbookBlocks.map((block) => (
                <HandbookSection
                  key={block.id}
                  slug={block.slug}
                  title={block.title}
                  document={block.content_rich_text}
                  fallback={block.content_markdown}
                />
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/80">
        <CardContent className="grid gap-4 p-5 sm:grid-cols-3">
          <div className="rounded-[1rem] border border-border/70 bg-background/72 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("meta.publishedBlocks")}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{handbookBlocks.length}</p>
          </div>
          <div className="rounded-[1rem] border border-border/70 bg-background/72 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("meta.slide")}</p>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {handbookQuery.data?.slideEmbedUrl ? t("meta.ready") : t("meta.externalOnly")}
            </p>
          </div>
          <div className="rounded-[1rem] border border-border/70 bg-background/72 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("meta.source")}</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <MapPinned className="h-4 w-4 text-muted-foreground" />
              {t("meta.sourceValue")}
            </div>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
