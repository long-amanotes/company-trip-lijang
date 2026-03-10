import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createAnalyticsDateRange,
  type AnalyticsDateRangeKey,
  type AnalyticsReportName,
} from "@/modules/admin/analytics/lib/types";
import { fetchAnalyticsReport } from "@/modules/admin/analytics/lib/adminAnalyticsApi";

type UseAnalyticsReportOptions = {
  defaultRangeKey?: AnalyticsDateRangeKey;
};

export function useAnalyticsReport<T extends AnalyticsReportName>(report: T, options: UseAnalyticsReportOptions = {}) {
  const [rangeKey, setRangeKey] = useState<AnalyticsDateRangeKey>(options.defaultRangeKey ?? "7d");
  const [compare, setCompare] = useState(false);
  const [filters, setFilters] = useState<Record<string, string | number | boolean | null>>({});

  const dateRange = useMemo(() => createAnalyticsDateRange(rangeKey), [rangeKey]);

  const query = useQuery({
    queryKey: ["admin-analytics", report, rangeKey, compare, filters],
    queryFn: () =>
      fetchAnalyticsReport({
        compare,
        dateRange,
        filters,
        report,
      }),
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: false,
  });

  return {
    compare,
    dateRange,
    filters,
    query,
    rangeKey,
    setCompare,
    setFilters,
    setRangeKey,
  } as {
    compare: boolean;
    dateRange: ReturnType<typeof createAnalyticsDateRange>;
    filters: Record<string, string | number | boolean | null>;
    query: typeof query & {
      data: (typeof query)["data"] extends infer TValue
        ? TValue extends undefined
          ? undefined
          : TValue
        : never;
    };
    rangeKey: AnalyticsDateRangeKey;
    setCompare: typeof setCompare;
    setFilters: typeof setFilters;
    setRangeKey: typeof setRangeKey;
  };
}
