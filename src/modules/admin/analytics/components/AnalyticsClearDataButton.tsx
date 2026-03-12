import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getSemanticStatusColors } from "@/lib/status-colors";
import { cn } from "@/lib/utils";
import { clearAnalyticsTrackingData } from "@/modules/admin/analytics/lib/adminAnalyticsApi";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";

export function AnalyticsClearDataButton() {
  const { t } = useTranslation("analytics");
  const queryClient = useQueryClient();
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2 | 3>(0);
  const dangerColors = getSemanticStatusColors("critical");

  const clearMutation = useMutation({
    mutationFn: clearAnalyticsTrackingData,
    onSuccess: async (data) => {
      setConfirmStep(0);
      await queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
      toast.success(
        t("clearTracking.success", {
          activeViews: data.cleared.activeViews,
          pageViews: data.cleared.pageViews,
        }),
      );
    },
    onError: (error) => {
      setConfirmStep(0);
      toast.error(error instanceof Error ? error.message : t("clearTracking.error"));
    },
  });

  const closeDialogs = () => {
    if (clearMutation.isPending) {
      return;
    }
    setConfirmStep(0);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={clearMutation.isPending}
        className={cn(
          "hover:bg-accent/60",
          dangerColors.border,
          dangerColors.text,
        )}
        onClick={() => setConfirmStep(1)}
      >
        {clearMutation.isPending ? t("clearTracking.pending") : t("clearTracking.button")}
      </Button>

      <AdminConfirmDialog
        open={confirmStep === 1}
        onCancel={closeDialogs}
        onConfirm={() => setConfirmStep(2)}
        title={t("clearTracking.noticeTitle")}
        description={t("clearTracking.noticeDescription")}
        confirmLabel={t("clearTracking.noticeConfirm")}
        variant="warning"
      />

      <AdminConfirmDialog
        open={confirmStep === 2}
        onCancel={closeDialogs}
        onConfirm={() => setConfirmStep(3)}
        title={t("clearTracking.confirmTitle")}
        description={t("clearTracking.confirmDescription")}
        confirmLabel={t("clearTracking.confirmLabel")}
        variant="danger"
      />

      <AdminConfirmDialog
        open={confirmStep === 3}
        onCancel={closeDialogs}
        onConfirm={() => clearMutation.mutate()}
        title={t("clearTracking.finalTitle")}
        description={t("clearTracking.finalDescription")}
        confirmLabel={t("clearTracking.finalConfirm")}
        variant="danger"
      />
    </>
  );
}
