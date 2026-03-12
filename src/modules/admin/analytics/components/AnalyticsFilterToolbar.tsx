import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { AnalyticsDateRangeKey } from "@/modules/admin/analytics/lib/types";

type AnalyticsFilterToolbarProps = {
  compare: boolean;
  onCompareChange: (compare: boolean) => void;
  onRangeChange: (range: AnalyticsDateRangeKey) => void;
  rangeKey: AnalyticsDateRangeKey;
};

const ranges: Array<{ key: AnalyticsDateRangeKey; labelKey: string }> = [
  { key: "24h", labelKey: "last24Hours" },
  { key: "7d", labelKey: "last7Days" },
  { key: "30d", labelKey: "last30Days" },
];

export function AnalyticsFilterToolbar({
  compare,
  onCompareChange,
  onRangeChange,
  rangeKey,
}: AnalyticsFilterToolbarProps) {
  const { t } = useTranslation("analytics");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {ranges.map((range) => (
        <Button
          key={range.key}
          type="button"
          variant={rangeKey === range.key ? "default" : "outline"}
          className={rangeKey === range.key ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-border bg-card/70 text-foreground/85 hover:bg-accent/60"}
          onClick={() => onRangeChange(range.key)}
        >
          {t(range.labelKey)}
        </Button>
      ))}
      <Button
        type="button"
        variant={compare ? "default" : "outline"}
        className={compare ? "bg-primary text-foreground hover:bg-primary/90" : "border-border bg-card/70 text-foreground/85 hover:bg-accent/60"}
        onClick={() => onCompareChange(!compare)}
      >
        {t("comparePrevious")}
      </Button>
    </div>
  );
}

