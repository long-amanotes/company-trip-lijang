import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { fetchLatestBuildInfo, getCurrentBuildInfo } from "@/lib/build-info";
import { registerAppServiceWorker, type UpdateServiceWorker } from "@/lib/pwa-registration";

const VERSION_TOAST_ID = "build-version-update";
export const BUILD_INFO_POLL_INTERVAL_MS = 5 * 60 * 1000;

export function BuildVersionMonitor() {
  const { t } = useTranslation("common");
  const promptKeyRef = useRef<string | null>(null);
  const swNeedsRefreshRef = useRef(false);
  const updateServiceWorkerRef = useRef<UpdateServiceWorker | null>(null);

  useEffect(() => {
    const currentBuild = getCurrentBuildInfo();
    let disposed = false;

    const showRefreshPrompt = (version: string | null, source: "metadata" | "service-worker") => {
      const promptKey = source === "service-worker" ? `sw:${version ?? currentBuild.version}` : `meta:${version ?? currentBuild.version}`;

      if (promptKeyRef.current === promptKey) {
        return;
      }

      promptKeyRef.current = promptKey;
      if (source === "service-worker") {
        swNeedsRefreshRef.current = true;
      }

      toast.info(t("update.title"), {
        id: VERSION_TOAST_ID,
        duration: Number.POSITIVE_INFINITY,
        closeButton: true,
        description: version
          ? t("update.descriptionWithVersion", { version })
          : t("update.description"),
        action: {
          label: t("actions.refresh"),
          onClick: () => {
            if (swNeedsRefreshRef.current && updateServiceWorkerRef.current) {
              void updateServiceWorkerRef.current(true);
              return;
            }

            window.location.reload();
          },
        },
        cancel: {
          label: t("actions.close"),
          onClick: () => {
            toast.dismiss(VERSION_TOAST_ID);
          },
        },
      });
    };

    updateServiceWorkerRef.current = registerAppServiceWorker({
      onNeedRefresh: () => {
        if (!disposed) {
          showRefreshPrompt(null, "service-worker");
        }
      },
      onRegisterError: (error: unknown) => {
        if (import.meta.env.DEV) {
          console.warn("service worker registration failed", error);
        }
      },
    });

    const checkForUpdates = async () => {
      if (disposed || document.visibilityState === "hidden") {
        return;
      }

      try {
        await updateServiceWorkerRef.current?.();
      } catch {
        // Ignore service worker probe failures and fall back to version polling.
      }

      const nextBuild = await fetchLatestBuildInfo();
      if (!nextBuild || nextBuild.version === currentBuild.version) {
        return;
      }

      showRefreshPrompt(nextBuild.version, "metadata");
    };

    const handleFocus = () => {
      void checkForUpdates();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdates();
      }
    };

    void checkForUpdates();
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkForUpdates();
      }
    }, BUILD_INFO_POLL_INTERVAL_MS);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      toast.dismiss(VERSION_TOAST_ID);
    };
  }, [t]);

  return null;
}
