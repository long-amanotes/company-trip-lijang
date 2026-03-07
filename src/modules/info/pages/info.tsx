import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Luggage, Heart, Compass, Globe } from "lucide-react";
import { useContentBlocks } from "@/modules/info/hooks/use-content-blocks";
import type { LucideIcon } from "lucide-react";

const sectionMeta: Record<string, { icon: LucideIcon; title: string }> = {
  "before-you-go": { icon: Globe, title: "Before You Go" },
  packing: { icon: Luggage, title: "Packing Checklist" },
  "health-safety": { icon: Heart, title: "Health & Safety" },
  "local-tips": { icon: Compass, title: "Local Tips" },
};

const Info = () => {
  const { data: blocks, isLoading } = useContentBlocks();

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">Trip Info & Guides</h1>
        <p className="text-sm text-muted-foreground mt-1">Everything you need to know before and during the trip.</p>
      </div>

      {isLoading ? (
        <div className="glass-card p-6 h-60 animate-pulse" />
      ) : (
        <div className="glass-card p-4 sm:p-6">
          <Accordion type="multiple" defaultValue={blocks?.length ? [blocks[0].id] : []}>
            {(blocks ?? []).map((block) => {
              const meta = sectionMeta[block.section] || { icon: Globe, title: block.title };
              const Icon = meta.icon;
              return (
                <AccordionItem key={block.id} value={block.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-display text-lg font-semibold">{block.title}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="prose prose-sm dark:prose-invert max-w-none pl-12 whitespace-pre-line text-foreground">
                      {block.content}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      )}
    </div>
  );
};

export default Info;
