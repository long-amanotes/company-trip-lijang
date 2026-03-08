import type { PropsWithChildren } from "react";
import { useEffect, useState } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import {
  captureAnalyticsEvent,
  captureError,
  captureSessionEnd,
  getAnalyticsConsentState,
  identifyAnalyticsUser,
  initAnalyticsService,
  refreshAnalyticsIdentityFromSession,
  setAnalyticsConsent,
  setAnalyticsGuestIdentity,
} from "@/analytics/analytics-service";
import { AnalyticsRouteTracker } from "@/analytics/AnalyticsRouteTracker";
import { readConsentState, isConsentRequiredByRegion } from "@/analytics/analytics-utils";
import { supabaseClient } from "@/utility/supabase-client";

async function syncAnalyticsIdentity(event: AuthChangeEvent, session: Session | null) {
  if (event === "SIGNED_OUT" || !session?.user) {
    setAnalyticsGuestIdentity();
    return;
  }

  const roleRow = await supabaseClient
    .from("user_roles")
    .select("role")
    .eq("user_id", session.user.id)
    .maybeSingle();

  await identifyAnalyticsUser({
    avatarUrl: null,
    displayName: null,
    email: session.user.email ?? "",
    id: session.user.id,
    role: ((roleRow.data as { role?: "admin" | "user" } | null)?.role ?? "user") as "admin" | "user",
  });

  if (event === "SIGNED_IN") {
    await captureAnalyticsEvent("login_succeeded", {});
  }
}

function AnalyticsConsentBanner() {
  const [consentState, setConsentState] = useState(getAnalyticsConsentState());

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
          onClick={() => {
            setAnalyticsConsent("denied");
            setConsentState(readConsentState());
          }}
        >
          Decline
        </button>
        <button
          type="button"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/90"
          onClick={() => {
            setAnalyticsConsent("granted");
            setConsentState(readConsentState());
          }}
        >
          Allow analytics
        </button>
      </div>
    </div>
  );
}

export function AnalyticsProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    initAnalyticsService();
    void refreshAnalyticsIdentityFromSession();

    const authSubscription = supabaseClient.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => {
        void syncAnalyticsIdentity(event, session);
      }, 0);
    }).data.subscription;

    const handleBeforeUnload = () => {
      captureSessionEnd();
    };

    const handleError = (event: ErrorEvent) => {
      captureError(event.error ?? new Error(event.message));
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      captureError(event.reason);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      authSubscription.unsubscribe();
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  return (
    <>
      <AnalyticsRouteTracker />
      <AnalyticsConsentBanner />
      {children}
    </>
  );
}
