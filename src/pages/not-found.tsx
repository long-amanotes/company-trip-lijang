import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NotFoundPage() {
  const { t } = useTranslation("errors");
  return (
    <div className="min-h-app-screen flex items-center justify-center px-4 py-6">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <CardTitle className="text-3xl">404</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground/80">{t("notFoundDescription")}</p>
          <Button asChild>
            <Link to="/">{t("common:actions.backToHome")}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
