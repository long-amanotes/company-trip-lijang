export type AnalyticsReportName =
  | "overview"
  | "feature_interest"
  | "paths"
  | "funnels"
  | "content_interest"
  | "qna_behavior"
  | "sessions"
  | "sessions_v2"
  | "tracking_health";

export type AnalyticsAdminActionName = "clear_tracking_data";

export type AnalyticsDateRangeKey = "24h" | "7d" | "30d";

export type AnalyticsDateRange = {
  from: string;
  label: string;
  to: string;
};

export type AnalyticsAlert = {
  description: string;
  id: string;
  label: string;
  metric: string;
  severity: "info" | "warning" | "critical";
};

export type AnalyticsKpi = {
  deltaPct: number | null;
  hint: string;
  id: string;
  label: string;
  value: number | string;
};

export type AnalyticsTrendPoint = {
  label: string;
  value: number;
};

export type AnalyticsModuleInterestRow = {
  avgDwellMs: number;
  ctaCtr: number;
  interestScore: number;
  moduleName: string;
  repeatOpens: number;
  totalOpens: number;
  uniqueViewers: number;
};

export type AnalyticsPathRow = {
  conversionRate: number;
  count: number;
  destination: string;
  id: string;
  nextSteps: Array<{
    count: number;
    label: string;
    share: number;
  }>;
  source: string;
};

export type AnalyticsContentRow = {
  downstreamActionRate: number;
  id: string;
  kind: "announcement" | "guide";
  openRate: number;
  repeatOpens: number;
  score: number;
  title: string;
  uniqueOpens: number;
};

export type AnalyticsFunnelRow = {
  id: string;
  name: string;
  steps: Array<{
    conversionRate: number;
    count: number;
    dropOffRate: number;
    label: string;
  }>;
  successRate: number;
};

export type AnalyticsQnaHourlyRow = {
  hour: string;
  interactions: number;
};

export type AnalyticsQnaReport = {
  anonymousRatio: number;
  likes: number;
  peakUsageHour: string;
  repliesCreated: number;
  votes: number;
  viewers: number;
  questionsCreated: number;
  hourlyActivity: AnalyticsQnaHourlyRow[];
};

export type AnalyticsSessionEvent = {
  id: string;
  label: string;
  severity: "normal" | "warning" | "critical";
  timestamp: string;
};

export type AnalyticsSessionRow = {
  entryPage: string;
  eventCount: number;
  friction: boolean;
  hasReplay: boolean;
  healthScore: number;
  id: string;
  replayUrl: string | null;
  summary: string;
  timeline: AnalyticsSessionEvent[];
  durationMs: number;
  userLabel: string;
};

export type AnalyticsSessionUser = {
  avatarUrl: string | null;
  currentPageLabel: string | null;
  currentPagePath: string | null;
  displayName: string | null;
  email: string | null;
  isGuest: boolean;
  isLive: boolean;
  label: string;
  lastSeenAt: string | null;
  userId: string | null;
};

export type AnalyticsSessionStep = {
  clickTarget: string | null;
  contentId: string | null;
  contentKind: string | null;
  ctaName: string | null;
  detail: string | null;
  durationMs: number | null;
  eventName: string;
  id: string;
  pagePath: string;
  scrollBucket: number | null;
  sectionKey: string | null;
  severity: "normal" | "warning" | "critical";
  timestamp: string;
};

export type AnalyticsSessionV2Row = {
  durationMs: number;
  entryPath: string;
  eventCount: number;
  friction: boolean;
  frictionTags: string[];
  hasReplay: boolean;
  healthScore: number;
  id: string;
  lastPath: string;
  replayUrl: string | null;
  summary: string;
  user: AnalyticsSessionUser;
};

export type AnalyticsSessionDetail = AnalyticsSessionV2Row & {
  steps: AnalyticsSessionStep[];
};

export type AnalyticsSessionsV2Report = {
  funnels: AnalyticsFunnelRow[];
  page: number;
  pageSize: number;
  selectedSession: AnalyticsSessionDetail | null;
  sessions: AnalyticsSessionV2Row[];
  totalCount: number;
};

export type AnalyticsHealthIssue = {
  count: number;
  id: string;
  label: string;
  moduleName: string;
  severity: "info" | "warning" | "critical";
};

export type AnalyticsHealthSummary = {
  duplicateRate: number;
  eventVolume: number;
  healthScore: number;
  missingEvents: number;
  schemaMismatches: number;
  issues: AnalyticsHealthIssue[];
};

export type AnalyticsOverviewReport = {
  alerts: AnalyticsAlert[];
  kpis: AnalyticsKpi[];
  moduleInterest: AnalyticsModuleInterestRow[];
  topContent: AnalyticsContentRow[];
  topPaths: AnalyticsPathRow[];
  trend: AnalyticsTrendPoint[];
};

export type AnalyticsFeatureInterestReport = {
  modules: AnalyticsModuleInterestRow[];
};

export type AnalyticsPathExplorerReport = {
  paths: AnalyticsPathRow[];
};

export type AnalyticsFunnelsReport = {
  funnels: AnalyticsFunnelRow[];
};

export type AnalyticsContentInterestReport = {
  content: AnalyticsContentRow[];
};

export type AnalyticsSessionsReport = {
  sessions: AnalyticsSessionRow[];
};

export type AnalyticsTrackingHealthReport = {
  summary: AnalyticsHealthSummary;
};

export type AnalyticsReportPayloadMap = {
  content_interest: AnalyticsContentInterestReport;
  feature_interest: AnalyticsFeatureInterestReport;
  funnels: AnalyticsFunnelsReport;
  overview: AnalyticsOverviewReport;
  paths: AnalyticsPathExplorerReport;
  qna_behavior: AnalyticsQnaReport;
  sessions: AnalyticsSessionsReport;
  sessions_v2: AnalyticsSessionsV2Report;
  tracking_health: AnalyticsTrackingHealthReport;
};

export type AnalyticsReportRequest = {
  compare: boolean;
  cursor?: string | null;
  dateRange: AnalyticsDateRange;
  filters?: Record<string, string | number | boolean | null>;
  report: AnalyticsReportName;
};

export type AnalyticsAdminActionRequest = {
  action: AnalyticsAdminActionName;
};

export type AnalyticsReportResponse<T> = {
  configured: boolean;
  data: T;
  meta: {
    compare: boolean;
    generatedAt: string;
    message?: string | null;
    range: AnalyticsDateRange;
  };
};

export type AnalyticsClearTrackingResponse = {
  cleared: {
    activeViews: number;
    pageViews: number;
  };
  message: string;
  ok: true;
};

export function createAnalyticsDateRange(rangeKey: AnalyticsDateRangeKey): AnalyticsDateRange {
  const now = new Date();
  const to = now.toISOString();
  const from = new Date(now);

  if (rangeKey === "24h") {
    from.setDate(from.getDate() - 1);
  } else if (rangeKey === "30d") {
    from.setDate(from.getDate() - 30);
  } else {
    from.setDate(from.getDate() - 7);
  }

  return {
    from: from.toISOString(),
    label: rangeKey,
    to,
  };
}

export function formatDurationMs(durationMs: number) {
  if (durationMs < 60_000) {
    return `${Math.max(Math.round(durationMs / 1000), 1)}s`;
  }

  const minutes = Math.floor(durationMs / 60_000);
  const seconds = Math.round((durationMs % 60_000) / 1000);
  return `${minutes}m ${seconds}s`;
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}
