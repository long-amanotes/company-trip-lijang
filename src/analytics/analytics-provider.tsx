import type { PropsWithChildren } from "react";
import { lazy, Suspense, useEffect, useState } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { useLocation } from "react-router";
import { readConsentState, isConsentRequiredByRegion } from "@/analytics/analytics-utils";
import { loadAnalyticsService } from "@/analytics/load-analytics-service";
import { cancelIdleTask, scheduleIdleTask } from "@/shared/lib/idle";
import { supabaseClient } from "@/utility/supabase-client";

const LazyAnalyticsRouteTracker = lazy(async () => ({
  default: (await import("@/analytics/AnalyticsRouteTracker")).AnalyticsRouteTracker,
}));

function isCriticalRoute(pathname: string) {
  return pathname === "/" || pathname.startsWith("/auth/callback");
}

async function syncAnalyticsIdentity(event: AuthChangeEvent, session: Session | null) {
  const analyticsService = await loadAnalyticsService();

  if (event === "SIGNED_OUT" || !session?.user) {
    analyticsService.setAnalyticsGuestIdentity();
    return;
  }

  const roleRow = await supabaseClient
    .from("user_roles")
    .select("role")
    .eq("user_id", session.user.id)
    .maybeSingle();

  await analyticsService.identifyAnalyticsUser({
    avatarUrl: null,
    displayName: null,
    email: session.user.email ?? "",
    id: session.user.id,
    role: ((roleRow.data as { role?: "admin" | "user" } | null)?.role ?? "user") as "admin" | "user",
  });

  if (event === "SIGNED_IN") {
    await analyticsService.captureAnalyticsEvent("login_succeeded", {});
  }
}

function AnalyticsConsentBanner() {
  const [consentState, setConsentState] = useState(() => readConsentState());

  if (!isConsentRequiredByRegion() || consentState !== "pending") {
    return null;
  }

  return (
    <div className="fixed inset-x-4 bottom-4 z-[70] rounded-[1.4rem] border border-white/12 bg-slate-950/92 p-4 shadow-[0_22px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:inset-x-auto sm:right-6 sm:w-[420px]">
      <p className="text-sm font-semibold text-white">Analytics consent</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        We use product analytics to understand which trip surfaces help travelers most. Sensitive data stays masked.
      </p>
      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          className="rounded-full border border-white/12 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/[0.04] hover:text-white"
          onClick={() => void loadAnalyticsService().then((analyticsService) => {
            analyticsService.setAnalyticsConsent("denied");
            setConsentState(readConsentState());
          })}
        >
          Decline
        </button>
        <button
          type="button"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/90"
          onClick={() => void loadAnalyticsService().then((analyticsService) => {
            analyticsService.setAnalyticsConsent("granted");
            setConsentState(readConsentState());
          })}
        >
          Allow analytics
        </button>
      </div>
    </div>
  );
}

export function AnalyticsProvider({ children }: PropsWithChildren) {
  const { pathname } = useLocation();
  const [analyticsReady, setAnalyticsReady] = useState(() => !isCriticalRoute(pathname));

  useEffect(() => {
    if (analyticsReady || isCriticalRoute(pathname)) {
      return;
    }

    const idleHandle = scheduleIdleTask(() => {
      setAnalyticsReady(true);
    }, { timeout: 600, fallbackDelay: 250 });

    return () => {
      cancelIdleTask(idleHandle);
    };
  }, [analyticsReady, pathname]);

  useEffect(() => {
    if (!analyticsReady) {
      return;
    }

    let isActive = true;
    let cleanup: (() => void) | undefined;

    void loadAnalyticsService().then((analyticsService) => {
      if (!isActive) {
        return;
      }

      analyticsService.initAnalyticsService();
      void analyticsService.refreshAnalyticsIdentityFromSession();

      const authSubscription = supabaseClient.auth.onAuthStateChange((event, session) => {
        window.setTimeout(() => {
          void syncAnalyticsIdentity(event, session);
        }, 0);
      }).data.subscription;

      const handleBeforeUnload = () => {
        analyticsService.captureSessionEnd();
      };

      const handleError = (event: ErrorEvent) => {
        analyticsService.captureError(event.error ?? new Error(event.message));
      };

      const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
        analyticsService.captureError(event.reason);
      };

      window.addEventListener("beforeunload", handleBeforeUnload);
      window.addEventListener("error", handleError);
      window.addEventListener("unhandledrejection", handleUnhandledRejection);

      cleanup = () => {
        authSubscription.unsubscribe();
        window.removeEventListener("beforeunload", handleBeforeUnload);
        window.removeEventListener("error", handleError);
        window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      };
    });

    return () => {
      isActive = false;
      cleanup?.();
    };
  }, [analyticsReady]);

  return (
    <>
      {analyticsReady ? (
        <Suspense fallback={null}>
          <LazyAnalyticsRouteTracker />
        </Suspense>
      ) : null}
      {analyticsReady ? <AnalyticsConsentBanner /> : null}
      {children}
    </>
  );
}
