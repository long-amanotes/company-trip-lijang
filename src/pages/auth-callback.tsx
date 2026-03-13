import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle, ChevronDown, Home, MapPinned, Plane, Shield } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { writeSessionStartedAt } from "@/utility/auth-session-policy";
import { supabaseClient } from "@/utility/supabase-client";

type CallbackErrorPayload = {
  error?: string;
  stage?: string;
  hint?: string;
  details?: Record<string, unknown>;
};

function buildErrorMessage(status: number, payload: CallbackErrorPayload | null) {
  const parts = [
    payload?.stage ? `[${payload.stage}]` : null,
    payload?.error ?? `Auth callback function failed (${status}).`,
    payload?.hint ?? null
  ].filter(Boolean);

  return parts.join(" ");
}

function formatDebugValue(value: unknown) {
  if (value === null) {
    return "null";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

type CallbackStatus = "loading" | "error" | "success";

type JourneyMilestone = {
  icon: LucideIcon;
  label: string;
};

function CallbackBackdrop({ compact }: { compact: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(circle at 18% 18%, rgba(148, 163, 184, 0.12), transparent 18%)",
            "radial-gradient(circle at 78% 14%, rgba(56, 189, 248, 0.16), transparent 22%)",
            "linear-gradient(180deg, #02060a 0%, #07111a 42%, #0a0f14 100%)"
          ].join(", ")
        }}
      />
      {!compact && <div className="absolute top-[14%] left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-300/10 blur-[140px]" />}
      {!compact && <div className="absolute top-[20%] right-[12%] h-40 w-40 rounded-full bg-sky-500/10 blur-[100px]" />}
      <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#05080c] via-[#071019]/95 to-transparent" />
      {!compact && (
        <div
          className="absolute inset-x-[-10%] bottom-0 h-[38%] opacity-80"
          style={{
            clipPath: "polygon(0 100%, 9% 66%, 22% 82%, 36% 44%, 48% 74%, 60% 38%, 73% 80%, 86% 55%, 100% 100%)",
            background: "linear-gradient(180deg, rgba(18, 28, 40, 0.92) 0%, rgba(4, 7, 11, 1) 100%)"
          }}
        />
      )}
      {!compact && (
        <div
          className="absolute inset-x-[-16%] bottom-[-4%] h-[32%] opacity-95"
          style={{
            clipPath: "polygon(0 100%, 13% 72%, 28% 88%, 41% 55%, 56% 82%, 68% 60%, 82% 87%, 100% 70%, 100% 100%)",
            background: "linear-gradient(180deg, rgba(8, 12, 18, 0.96) 0%, rgba(1, 3, 6, 1) 100%)"
          }}
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/80 to-transparent" />
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle, transparent 18%, rgba(2, 6, 10, 0.88) 100%)"
        }}
      />
    </div>
  );
}

function StatusHalo({
  compact,
  reducedMotion,
  status
}: {
  compact: boolean;
  reducedMotion: boolean;
  status: CallbackStatus;
}) {
  const showOrbit = status !== "error" && !reducedMotion && !compact;
  const isLoading = status === "loading" && !reducedMotion;
  const isSuccess = status === "success" && !reducedMotion;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <motion.div
        className={cn(
          "absolute inset-[-14px] rounded-full border",
          status === "error"
            ? "border-rose-300/18"
            : status === "success"
              ? "border-emerald-200/24"
              : "border-sky-200/22"
        )}
        animate={
          isLoading
            ? { scale: [1, 1.1, 1], opacity: [0.2, 0.45, 0.2] }
            : isSuccess
              ? { scale: [1, 1.2, 1.05], opacity: [0.24, 0.48, 0.18] }
              : { scale: 1, opacity: status === "error" ? 0.18 : 0.24 }
        }
        transition={
          isLoading
            ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
            : isSuccess
              ? { duration: 0.95, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.2 }
        }
      />

      {showOrbit && (
        <motion.div
          className={cn(
            "absolute inset-[-26px] rounded-full border border-dashed",
            status === "success" ? "border-emerald-200/20" : "border-sky-200/18"
          )}
          animate={
            isLoading
              ? { rotate: 360, opacity: [0.16, 0.4, 0.16] }
              : { rotate: 180, scale: [1, 1.18], opacity: [0.3, 0] }
          }
          transition={
            isLoading
              ? { duration: 7, repeat: Infinity, ease: "linear" }
              : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }
          }
        />
      )}

      {isLoading && (
        <>
          <motion.div
            className="absolute inset-[-18px]"
            animate={{ rotate: 360 }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-sky-100 shadow-[0_0_14px_rgba(186,230,253,0.95)]" />
          </motion.div>
          <motion.div
            className="absolute inset-[-22px]"
            animate={{ rotate: -360 }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white/70 shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
          </motion.div>
        </>
      )}

      <AnimatePresence>
        {isSuccess && (
          <motion.div
            key="success-burst"
            className="absolute inset-[-32px] rounded-full bg-emerald-300/12 blur-2xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0, 0.55, 0.18], scale: [0.8, 1.28, 1.05] }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function JourneyProgress({
  activeIndex,
  milestones,
  reducedMotion,
  status
}: {
  activeIndex: number;
  milestones: JourneyMilestone[];
  reducedMotion: boolean;
  status: CallbackStatus;
}) {
  const progressStops = [18, 58, 100];
  const progressWidth =
    status === "success" ? progressStops[progressStops.length - 1] : progressStops[Math.max(0, activeIndex)] ?? 18;

  return (
    <div className="w-full">
      <div className="relative mx-auto h-14 w-full max-w-xl">
        <div className="absolute inset-x-[10%] top-1/2 -translate-y-1/2">
          <div className="relative h-px bg-white/10">
            <motion.div
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-full bg-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.55)]"
              animate={{ width: `${Math.max(progressWidth, 6)}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            />
            {!reducedMotion && status !== "error" && (
              <motion.div
                aria-hidden
                className={cn(
                  "absolute inset-y-[-2px] left-0 w-24 rounded-full bg-gradient-to-r blur-sm",
                  status === "success"
                    ? "from-emerald-300/0 via-emerald-100/90 to-emerald-300/0"
                    : "from-sky-300/0 via-sky-100/90 to-sky-300/0"
                )}
                animate={status === "success" ? { x: ["68%", "112%"], opacity: [0, 0.95, 0] } : { x: ["-15%", "108%"], opacity: [0, 0.95, 0] }}
                transition={
                  status === "success"
                    ? { duration: 0.9, ease: "easeInOut" }
                    : { duration: 2.1, repeat: Infinity, ease: "easeInOut" }
                }
              />
            )}
            {status === "loading" && !reducedMotion && (
              <motion.div
                aria-hidden
                className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-sky-200 shadow-[0_0_22px_rgba(125,211,252,0.8)]"
                animate={{ left: ["0%", "100%"], x: ["-50%", "-50%"] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </div>
        </div>

        <div className="absolute inset-0 grid grid-cols-3 gap-3">
          {milestones.map(({ icon: Icon, label }, index) => {
            const reached = status === "success" || index < activeIndex;
            const active = status === "loading" ? index === activeIndex : status === "success" ? index === activeIndex : false;
            const shouldAnimate = !reducedMotion && ((status === "loading" && active) || (status === "success" && reached));

            return (
              <div key={label} className="flex flex-col items-center justify-between">
                <motion.div
                  animate={
                    shouldAnimate && status === "loading"
                      ? { y: [0, -5, 0], scale: [1, 1.04, 1] }
                      : shouldAnimate && status === "success"
                        ? { y: [0, -4, 0], scale: [1, 1.1, 1] }
                      : { y: 0, scale: 1 }
                  }
                  transition={
                    status === "loading" && shouldAnimate
                      ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                      : status === "success" && shouldAnimate
                        ? { duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0.2 }
                  }
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full border transition-colors",
                    reached || active
                      ? "border-sky-300/50 bg-sky-300/12 text-sky-100 shadow-[0_0_28px_rgba(56,189,248,0.18)]"
                      : "border-white/10 bg-white/[0.03] text-slate-400"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </motion.div>
                <span
                  className={cn(
                    "typography-label tracking-[0.22em]",
                    reached || active ? "text-slate-100" : "text-slate-400"
                  )}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CompactJourneyProgress({
  activeIndex,
  milestones,
  status
}: {
  activeIndex: number;
  milestones: JourneyMilestone[];
  status: CallbackStatus;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {milestones.map(({ icon: Icon, label }, index) => {
        const reached = status === "success" || index < activeIndex;
        const active = status === "loading" ? index === activeIndex : status === "success" ? index === activeIndex : false;

        return (
          <div key={label} className="flex flex-col items-center gap-2 text-center">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                reached || active
                  ? "border-sky-300/45 bg-sky-300/12 text-sky-100"
                  : "border-white/10 bg-white/[0.03] text-slate-400"
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span
              className={cn(
                "max-w-[5rem] text-[10px] font-semibold uppercase tracking-[0.08em] leading-[1.3]",
                reached || active ? "text-slate-100" : "text-slate-400"
              )}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AuthCallbackPage() {
  const { t } = useTranslation(["auth", "common", "dashboard"]);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const isCompactMobile = useMediaQuery("(max-width: 640px)");
  const [status, setStatus] = useState<CallbackStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorPayload, setErrorPayload] = useState<CallbackErrorPayload | null>(null);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  const searchParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const code = useMemo(() => searchParams.get("code"), [searchParams]);
  const auth0Error = useMemo(() => searchParams.get("error"), [searchParams]);
  const auth0ErrorDescription = useMemo(() => searchParams.get("error_description"), [searchParams]);
  const callbackStateKey = useMemo(() => (code ? `auth0-callback:${code}` : null), [code]);
  const loadingSteps = useMemo(
    () => [
      t("auth:callback.steps.signingIn"),
      t("auth:callback.steps.securingSession"),
      t("auth:callback.steps.openingDashboard")
    ],
    [t]
  );
  const milestones = useMemo<JourneyMilestone[]>(
    () => [
      { icon: Plane, label: t("auth:callback.milestones.trip") },
      { icon: Shield, label: t("auth:callback.milestones.security") },
      { icon: Home, label: t("auth:callback.milestones.dashboard") }
    ],
    [t]
  );

  useEffect(() => {
    if (status !== "loading" || reduceMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setLoadingStepIndex((current) => (current + 1) % loadingSteps.length);
    }, 1600);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadingSteps.length, reduceMotion, status]);

  useEffect(() => {
    if (status !== "success") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      navigate("/dashboard", { replace: true });
    }, reduceMotion ? 450 : 1250);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [navigate, reduceMotion, status]);

  useEffect(() => {
    const run = async () => {
      if (auth0Error) {
        const payload = {
          error: auth0ErrorDescription ? `${auth0Error}: ${auth0ErrorDescription}` : auth0Error,
          stage: "auth0-authorize",
          hint: "Check Auth0 application settings, Allowed Callback URLs, and the Google social connection."
        };

        setErrorPayload(payload);
        setStatus("error");
        setErrorMessage(buildErrorMessage(400, payload));
        return;
      }

      if (!code) {
        setErrorPayload(null);
        setStatus("error");
        setErrorMessage("Missing authorization code from Auth0 callback.");
        return;
      }

      if (callbackStateKey) {
        const existingState = sessionStorage.getItem(callbackStateKey);
        if (existingState === "done") {
          navigate("/dashboard", { replace: true });
          return;
        }
        if (existingState === "in-flight") {
          return;
        }
        sessionStorage.setItem(callbackStateKey, "in-flight");
      }

      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;

        if (!supabaseUrl || !anonKey) {
          throw new Error("Supabase env is missing. Please configure .env.");
        }

        setErrorPayload(null);

        const response = await fetch(`${supabaseUrl}/functions/v1/auth0-callback`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`
          },
          body: JSON.stringify({
            code,
            redirect_uri: `${window.location.origin}/auth/callback`,
            client_id: auth0ClientId
          })
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as CallbackErrorPayload | null;
          setErrorPayload(payload);
          throw new Error(buildErrorMessage(response.status, payload));
        }

        const payload = await response.json();

        const session = payload.session || payload;
        if (session?.access_token && session?.refresh_token) {
          const { error } = await supabaseClient.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
          });

          if (error) {
            throw error;
          }

          writeSessionStartedAt(Date.now());
        } else {
          throw new Error("No Supabase session returned from auth0-callback function.");
        }

        setStatus("success");
        if (callbackStateKey) {
          sessionStorage.setItem(callbackStateKey, "done");
        }
      } catch (error) {
        if (callbackStateKey) {
          sessionStorage.removeItem(callbackStateKey);
        }
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Unexpected callback error.");
      }
    };

    void run();
  }, [auth0Error, auth0ErrorDescription, callbackStateKey, code, navigate]);

  const statusLabel =
    status === "loading"
      ? loadingSteps[reduceMotion ? 0 : loadingStepIndex]
      : status === "success"
        ? t("auth:callback.success.message")
        : t("auth:callback.error.description");
  const headline = status === "error" ? t("auth:callback.error.title") : t("auth:callback.title");
  const statusIcon =
    status === "error" ? (
      <AlertTriangle className="h-8 w-8" />
    ) : status === "success" ? (
      <CheckCircle className="h-8 w-8" />
    ) : (
      <MapPinned className="h-8 w-8" />
    );
  const showDebugSection = Boolean(errorMessage || errorPayload?.stage || errorPayload?.hint || errorPayload?.details);

  return (
    <div className="signin-glass-theme min-h-app-screen relative overflow-hidden bg-[#02060a] text-slate-100">
      <CallbackBackdrop compact={isCompactMobile} />

      {!isCompactMobile && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-[18%] left-[12%] h-28 w-28 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute right-[8%] bottom-[20%] h-36 w-36 rounded-full bg-sky-400/8 blur-[100px]" />
        </div>
      )}

      <main className="min-h-app-screen relative z-10 flex items-center justify-center px-4 pb-[calc(1rem+var(--app-safe-bottom))] pt-[calc(var(--app-safe-top)+1rem)] sm:p-6">
        <div className="w-full max-w-4xl">
          <div className="mb-4 hidden items-center justify-between px-4 lg:flex">
            <div className="typography-label flex items-center gap-3 tracking-[0.34em] text-slate-300/80">
              <div className="h-px w-10 bg-white/12" />
              <span>{t("dashboard:tripTitle")}</span>
            </div>
            <p className="typography-label tracking-[0.34em] text-slate-400">Amanotes</p>
          </div>

          <section className="glass-dark relative overflow-hidden rounded-[1.75rem] border border-white/10 px-5 py-7 shadow-[0_20px_56px_rgba(0,0,0,0.42)] sm:rounded-[2rem] sm:px-10 sm:py-12 sm:shadow-[0_28px_80px_rgba(0,0,0,0.52)]">
            <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/45 to-transparent" />
            {status !== "error" && !reduceMotion && !isCompactMobile && (
              <motion.div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute left-1/2 top-10 h-28 w-56 -translate-x-1/2 rounded-full blur-3xl",
                  status === "success" ? "bg-emerald-300/16" : "bg-sky-300/14"
                )}
                animate={
                  status === "success"
                    ? { opacity: [0.18, 0.42, 0.08], scale: [0.95, 1.18, 1.32] }
                    : { x: ["-18%", "18%", "-18%"], opacity: [0.12, 0.32, 0.12], scale: [0.96, 1.08, 0.96] }
                }
                transition={
                  status === "success"
                    ? { duration: 1.05, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 3.8, repeat: Infinity, ease: "easeInOut" }
                }
              />
            )}

            <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
              <motion.div
                animate={
                  status === "loading" && !reduceMotion
                    ? { y: [0, -8, 0], scale: [1, 1.03, 1] }
                    : status === "success" && !reduceMotion
                      ? { y: [0, -6, 0], scale: [1, 1.14, 0.98, 1], rotate: [0, -3, 3, 0] }
                    : { y: 0, scale: 1 }
                }
                transition={
                  status === "loading" && !reduceMotion
                    ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                    : status === "success" && !reduceMotion
                      ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
                      : { duration: 0.2 }
                }
                className={cn(
                  "relative mb-5 flex h-18 w-18 items-center justify-center rounded-full border sm:mb-6 sm:h-20 sm:w-20",
                  status === "error"
                    ? "border-rose-400/30 bg-rose-400/10 text-rose-100"
                    : status === "success"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                      : "border-sky-300/30 bg-sky-300/10 text-sky-100"
                )}
              >
                <StatusHalo compact={isCompactMobile} reducedMotion={!!reduceMotion} status={status} />
                {statusIcon}
              </motion.div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">{headline}</h1>

              <div
                aria-live="polite"
                role={status === "error" ? "alert" : "status"}
                className="mt-4 min-h-[2.75rem] max-w-xl sm:min-h-[3.5rem]"
              >
                {reduceMotion ? (
                  <p
                    className={cn(
                      "font-ui text-sm leading-relaxed sm:text-lg",
                      status === "error"
                        ? "text-rose-100/90"
                        : status === "success"
                          ? "text-emerald-100/90"
                          : "text-slate-200"
                    )}
                  >
                    {statusLabel}
                  </p>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${status}-${statusLabel}`}
                      initial={{ opacity: 0, y: status === "success" ? 12 : 10, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                      transition={{ duration: status === "success" ? 0.45 : 0.3, ease: "easeOut" }}
                      className={cn(
                        "font-ui text-sm leading-relaxed sm:text-lg",
                        status === "error"
                          ? "text-rose-100/90"
                          : status === "success"
                            ? "text-emerald-100/90"
                            : "text-slate-200"
                      )}
                    >
                      {statusLabel}
                    </motion.p>
                  </AnimatePresence>
                )}
              </div>

              <div className="mt-8 w-full max-w-xl">
                {isCompactMobile ? (
                  <CompactJourneyProgress
                    activeIndex={status === "success" ? milestones.length - 1 : loadingStepIndex}
                    milestones={milestones}
                    status={status}
                  />
                ) : (
                  <JourneyProgress
                    activeIndex={status === "success" ? milestones.length - 1 : loadingStepIndex}
                    milestones={milestones}
                    reducedMotion={!!reduceMotion}
                    status={status}
                  />
                )}
              </div>

              {status !== "error" && (
                <p className="mt-8 font-ui text-sm italic tracking-[0.03em] text-slate-400">{t("auth:callback.wait")}</p>
              )}

              {status === "error" && (
                <div className="mt-8 flex w-full max-w-xl flex-col items-stretch gap-4">
                  <Button
                    className="mx-auto w-full max-w-xs"
                    onClick={() => navigate("/", { replace: true })}
                    size="lg"
                    variant="outline"
                  >
                    {t("common:actions.backToHome")}
                  </Button>

                  {showDebugSection && (
                    <details className="group rounded-2xl border border-white/10 bg-black/25 text-left">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-ui text-sm text-slate-300">
                        <span>{t("auth:callback.technicalDetails")}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="space-y-4 border-t border-white/8 px-4 py-4 font-ui text-sm text-slate-300">
                        {errorMessage && (
                          <div>
                            <p className="typography-label text-slate-400">
                              {t("auth:callback.technicalMessage")}
                            </p>
                            <p className="mt-2 leading-relaxed text-slate-300">{errorMessage}</p>
                          </div>
                        )}

                        {errorPayload?.stage && (
                          <div>
                            <p className="typography-label text-slate-400">
                              {t("auth:callback.failureStage")}
                            </p>
                            <p className="mt-2 text-slate-300">{errorPayload.stage}</p>
                          </div>
                        )}

                        {errorPayload?.hint && (
                          <div>
                            <p className="typography-label text-slate-400">
                              {t("auth:callback.hint")}
                            </p>
                            <p className="mt-2 leading-relaxed text-slate-300">{errorPayload.hint}</p>
                          </div>
                        )}

                        {errorPayload?.details && Object.keys(errorPayload.details).length > 0 && (
                          <div>
                            <p className="typography-label text-slate-400">
                              {t("auth:callback.debugDetails")}
                            </p>
                            <ul className="mt-2 space-y-2 text-sm text-slate-400">
                              {Object.entries(errorPayload.details).map(([key, value]) => (
                                <li key={key}>
                                  <span className="font-medium text-slate-200">{key}:</span> {formatDebugValue(value)}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </details>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
