import { AlertTriangle, BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AnalyticsSurfaceStateProps = {
  message?: string | null;
  state: "empty" | "error" | "loading" | "not-configured";
};

export function AnalyticsSurfaceState({ message, state }: AnalyticsSurfaceStateProps) {
  const { t } = useTranslation("analytics");

  const icon = state === "loading" ? BarChart3 : AlertTriangle;
  const Icon = icon;
  const title =
    state === "loading"
      ? t("loading")
      : state === "error"
        ? t("error")
      : state === "not-configured"
        ? t("notConfigured")
        : t("empty");

  const description =
    state === "loading"
      ? "Waiting for the PostHog proxy to return curated analytics."
      : state === "error"
        ? "Resolve the authentication or function error, then retry the analytics request."
        : "Check environment variables and tracking rollout state for this report.";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Icon className="h-5 w-5" />
          {title}
        </CardTitle>
        {message && <CardDescription>{message}</CardDescription>}
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">{description}</CardContent>
    </Card>
  );
}
