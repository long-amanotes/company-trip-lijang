import { AlertTriangle, BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AnalyticsSurfaceStateProps = {
  message?: string | null;
  state: "empty" | "loading" | "not-configured";
};

export function AnalyticsSurfaceState({ message, state }: AnalyticsSurfaceStateProps) {
  const { t } = useTranslation("analytics");

  const icon = state === "loading" ? BarChart3 : AlertTriangle;
  const Icon = icon;
  const title =
    state === "loading"
      ? t("loading")
      : state === "not-configured"
        ? t("notConfigured")
        : t("empty");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Icon className="h-5 w-5" />
          {title}
        </CardTitle>
        {message && <CardDescription>{message}</CardDescription>}
      </CardHeader>
      <CardContent className="text-sm text-slate-400">
        {state === "loading"
          ? "Waiting for the PostHog proxy to return curated analytics."
          : "Check environment variables and tracking rollout state for this report."}
      </CardContent>
    </Card>
  );
}

