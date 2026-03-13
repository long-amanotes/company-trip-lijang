import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useInvalidateAuthStore, useLogin } from "@refinedev/core";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { CountdownTimer } from "@/components/landing/countdown-timer";
import { PublicQnAWidget } from "@/components/landing/public-qna-widget";
import { AnnouncementsWidget } from "@/components/landing/announcements-widget";
import { cn } from "@/lib/utils";
import { clearDebugRole } from "@/providers/auth-provider";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { cancelIdleTask, scheduleIdleTask } from "@/shared/lib/idle";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

const stagger = 0.08;

function getFadeUp(reducedMotion: boolean) {
  return {
    initial: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reducedMotion ? 0 : 0.5,
      ease: [0.25, 0.46, 0.45, 0.94] as const
    }
  };
}

type LandingMedia = Database["public"]["Tables"]["landing_media"]["Row"];

const FALLBACK_IMAGE = "/media/landing-hero-mobile.webp";

const GOOGLE_LOGO_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath fill='%234285F4' d='M24 9.5c3.5 0 6.6 1.3 9 3.4l6.7-6.7C35.5 2.3 30.1 0 24 0 14.6 0 6.7 5.7 2.9 13.7l7.8 6C12.5 13.3 17.8 9.5 24 9.5z'/%3E%3Cpath fill='%2334A853' d='M46.5 24.5c0-1.5-.1-3-.4-4.4H24v8.4h12.7c-.6 3-2.4 5.5-5 7.2l7.7 6c4.5-4.1 7.1-10.3 7.1-17.2z'/%3E%3Cpath fill='%23FBBC05' d='M10.7 28.7c-1-3-1-6.3 0-9.4l-7.8-6C-1 19.2-1 28.8 2.9 34.3l7.8-5.6z'/%3E%3Cpath fill='%23EA4335' d='M24 48c6.5 0 11.9-2.2 15.9-5.9l-7.7-6c-2.1 1.4-4.8 2.2-8.1 2.2-6.2 0-11.5-4.2-13.4-9.9l-7.8 6C6.7 42.3 14.6 48 24 48z'/%3E%3C/svg%3E`;

const DEV_AUTH_ACCOUNTS = {
  admin: {
    email: import.meta.env.VITE_LOCAL_DEV_ADMIN_EMAIL || "",
    password: import.meta.env.VITE_LOCAL_DEV_ADMIN_PASSWORD || "",
    redirectTo: "/admin"
  },
  user: {
    email: import.meta.env.VITE_LOCAL_DEV_USER_EMAIL || "",
    password: import.meta.env.VITE_LOCAL_DEV_USER_PASSWORD || "",
    redirectTo: "/dashboard"
  }
} as const;

function LoginButtonMark({
  pending,
  reducedMotion
}: {
  pending: boolean;
  reducedMotion: boolean;
}) {
  return (
    <span
      className={cn(
        "relative flex h-8 w-8 items-center justify-center rounded-full bg-white transition-colors duration-300",
        pending && "bg-white/14 ring-1 ring-white/20"
      )}
    >
      {pending ? (
        <>
          {!reducedMotion && (
            <motion.span
              aria-hidden
              className="absolute inset-[-3px] rounded-full border border-white/20"
              animate={{ scale: [0.96, 1.08, 0.96], opacity: [0.18, 0.45, 0.18] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <motion.span
            aria-hidden
            className="absolute inset-[1px] rounded-full border-2 border-slate-950/10 border-t-slate-950/75"
            animate={reducedMotion ? { rotate: 0 } : { rotate: 360 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.85, repeat: Infinity, ease: "linear" }}
          />
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-slate-950/75" />
        </>
      ) : (
        <img
          src={GOOGLE_LOGO_SVG}
          alt="Google"
          className="h-5 w-5"
        />
      )}
    </span>
  );
}

export function PublicHomePage() {
  const [backgroundImages, setBackgroundImages] = useState<LandingMedia[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [nextImageIndex, setNextImageIndex] = useState<number | null>(null);
  const currentIndexRef = useRef(0);
  const loginButtonRef = useRef<HTMLButtonElement | null>(null);
  const loginPromptTimeoutRef = useRef<number | null>(null);
  currentIndexRef.current = currentImageIndex;
  const reduceMotion = useReducedMotion();
  const isDesktopLanding = useMediaQuery("(min-width: 1024px)");
  const shouldReduceLandingEffects = reduceMotion || !isDesktopLanding;
  const fadeUp = getFadeUp(!!reduceMotion);
  const { mutate: login, isPending } = useLogin();
  const navigate = useNavigate();
  const invalidateAuthStore = useInvalidateAuthStore();
  const [debugEntering, setDebugEntering] = useState(false);
  const [isLoginPromptActive, setIsLoginPromptActive] = useState(false);
  const { t } = useTranslation(["auth", "dashboard", "errors"]);
  const [loginPromptReason, setLoginPromptReason] = useState(
    () => t("auth:signInPrompt")
  );
  useEffect(() => {
    setLoginPromptReason(t("auth:signInPrompt"));
  }, [t]);

  useEffect(() => {
    if (!isDesktopLanding) {
      setBackgroundImages([]);
      setCurrentImageIndex(0);
      setNextImageIndex(null);
      return;
    }

    const idleHandle = scheduleIdleTask(() => {
      void fetchBackgroundImages();
    }, { timeout: 900, fallbackDelay: 250 });

    return () => {
      cancelIdleTask(idleHandle);
    };
  }, [isDesktopLanding]);

  useEffect(() => {
    if (shouldReduceLandingEffects || backgroundImages.length <= 1) return;

    const interval = setInterval(() => {
      setNextImageIndex((currentIndexRef.current + 1) % backgroundImages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [backgroundImages.length, shouldReduceLandingEffects]);

  useEffect(() => {
    if (nextImageIndex === null) return;
    const t = setTimeout(() => {
      setCurrentImageIndex(nextImageIndex);
      setNextImageIndex(null);
    }, 1500);
    return () => clearTimeout(t);
  }, [nextImageIndex]);

  useEffect(() => {
    if (backgroundImages.length === 0) {
      setCurrentImageIndex(0);
      setNextImageIndex(null);
      return;
    }

    if (currentImageIndex >= backgroundImages.length) {
      setCurrentImageIndex(0);
    }
  }, [backgroundImages.length, currentImageIndex]);

  useEffect(() => {
    return () => {
      if (loginPromptTimeoutRef.current !== null) {
        window.clearTimeout(loginPromptTimeoutRef.current);
      }
    };
  }, []);

  async function fetchBackgroundImages() {
    try {
      const { data, error } = await supabaseClient
        .from("landing_media")
        .select("*")
        .eq("type", "hero_background")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) throw error;

      const rows = (data ?? []) as LandingMedia[];

      const activeImages = rows.filter((item) => {
        if (item.type !== "hero_background") return false;
        if (!item.is_active) return false;
        if (!item.image_url || !item.image_url.trim()) return false;
        return true;
      });

      setBackgroundImages(activeImages);
    } catch (error) {
      console.error("Error fetching background images:", error);
    }
  }

  async function handleDebugEnter(role: "admin" | "user") {
    setDebugEntering(true);
    try {
      clearDebugRole();
      await supabaseClient.auth.signOut();
      const account = DEV_AUTH_ACCOUNTS[role];

      if (!account.email || !account.password) {
        throw new Error(
          `Missing local dev credentials. Set VITE_LOCAL_DEV_${role.toUpperCase()}_EMAIL and VITE_LOCAL_DEV_${role.toUpperCase()}_PASSWORD in .env.local.`
        );
      }

      const { error } = await supabaseClient.auth.signInWithPassword({
        email: account.email,
        password: account.password
      });

      if (error) {
        throw error;
      }

      await invalidateAuthStore();
      navigate(account.redirectTo, { replace: true });
    } catch (error) {
      toast.error(t("auth:localDevSignInFailed"), {
        description:
          error instanceof Error ? error.message : t("auth:couldNotCreateSession"),
      });
    } finally {
      setDebugEntering(false);
    }
  }

  function highlightLoginCta(reason: string) {
    setLoginPromptReason(reason);
    setIsLoginPromptActive(true);

    if (loginPromptTimeoutRef.current !== null) {
      window.clearTimeout(loginPromptTimeoutRef.current);
    }

    loginPromptTimeoutRef.current = window.setTimeout(() => {
      setIsLoginPromptActive(false);
    }, 4000);
  }

  function handleRequireLoginForAnnouncements() {
    const reason = t("auth:signInUnlockNotices");
    highlightLoginCta(reason);

    if (window.matchMedia("(min-width: 1024px)").matches) {
      loginButtonRef.current?.focus({ preventScroll: true });
      return;
    }

    loginButtonRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center"
    });

    window.setTimeout(() => {
      loginButtonRef.current?.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 350);
  }

  const images = isDesktopLanding ? backgroundImages : [];
  const useFallback = images.length === 0;
  const currentImageUrl = useFallback
    ? FALLBACK_IMAGE
    : images[currentImageIndex]?.image_url ?? FALLBACK_IMAGE;
  const nextImageUrl =
    !shouldReduceLandingEffects && images.length > 1 ? images[(currentImageIndex + 1) % images.length].image_url : null;
  const isTransitioning = !shouldReduceLandingEffects && nextImageIndex !== null;

  const cinematicOverlay =
    "linear-gradient(180deg, rgba(0, 0, 0, 0.74) 0%, rgba(0, 0, 0, 0.86) 100%)";

  return (
    <div className="signin-glass-theme min-h-app-screen relative overflow-hidden bg-[#02060a] text-slate-100">
      <div className="absolute right-4 top-[calc(var(--app-safe-top)+1rem)] z-20">
        <LanguageSwitcher />
      </div>
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none hero-vignette">
        <div className={cn("absolute inset-0 h-full w-full", !shouldReduceLandingEffects && "hero-bg-animate")}>
          <div
            className="hero-bg-crossfade absolute inset-0 w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `${cinematicOverlay}, url('${currentImageUrl}')`,
              opacity: isTransitioning ? 0 : 1
            }}
          />
          {images.length > 1 && (
            <div
              className="hero-bg-crossfade absolute inset-0 w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `${cinematicOverlay}, url('${nextImageUrl}')`,
                opacity: isTransitioning ? 1 : 0
              }}
            />
          )}
        </div>
      </div>

      <main className="min-h-app-screen relative z-10 flex items-center justify-center px-4 pb-[calc(1.25rem+var(--app-safe-bottom))] pt-[calc(var(--app-safe-top)+1rem)] md:p-8 lg:p-12">
        <div className="grid w-full max-w-[1536px] grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:items-center lg:gap-6">
          <motion.div
            className={cn("order-2 lg:order-1 lg:col-span-3", isDesktopLanding && "panel-float")}
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 5 }}
          >
            <PublicQnAWidget />
          </motion.div>

          <div className="order-1 flex flex-col items-center justify-center gap-8 py-10 text-center lg:order-2 lg:col-span-6 lg:gap-10 lg:py-0">
            <div className="space-y-5 sm:space-y-6">
              <motion.p
                className="typography-label text-cta-gradient px-4 font-black tracking-[0.22em] sm:text-xs sm:tracking-[0.3em]"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 0 }}
              >
                {t("dashboard:tripTitle")}
              </motion.p>
              <motion.h1
                className="typography-hero-headline max-w-[12ch] text-[clamp(3.05rem,12vw,4.8rem)] leading-[0.92] text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] md:text-7xl lg:max-w-none lg:text-8xl xl:text-9xl"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 1 }}
              >
                {t("dashboard:readyForLijiang").split("\n").map((line, i, arr) => (
                  <span key={i}>
                    {line}
                    {i < arr.length - 1 && <br />}
                  </span>
                ))}
              </motion.h1>
              <motion.div
                className="mx-auto h-1 w-40 rounded-full bg-cta-gradient shadow-[0_0_20px_rgba(255,255,255,0.18)] sm:w-52"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 2 }}
              />
              <motion.p
                className="typography-hero-subtitle mx-auto max-w-[520px] px-2 text-slate-100"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 3 }}
              >
                {t("dashboard:heroSubtext")}
              </motion.p>
            </div>

            <motion.div
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 4 }}
            >
              <CountdownTimer />
            </motion.div>

            <motion.div
              className="flex w-full flex-col items-center gap-3"
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 5 }}
            >
              <motion.button
                ref={loginButtonRef}
                type="button"
                onClick={() => login({})}
                disabled={isPending}
                className={cn(
                  "group relative flex h-auto min-h-12 items-center gap-3 rounded-xl bg-cta-gradient px-7 py-4 font-ui text-base font-black text-slate-950 shadow-[0_8px_32px_rgba(255,255,255,0.12)] transition-all duration-300 hover:shadow-[0_12px_40px_rgba(255,255,255,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:pointer-events-none disabled:opacity-70 sm:gap-4 sm:px-10 sm:py-6 sm:text-lg",
                  isLoginPromptActive &&
                    "scale-[1.02] ring-4 ring-white/20 shadow-[0_14px_52px_rgba(255,255,255,0.22)] lg:scale-105 lg:ring-white/35"
                )}
                whileHover={shouldReduceLandingEffects ? undefined : { scale: 1.03 }}
                whileTap={shouldReduceLandingEffects ? undefined : { scale: 0.98 }}
                transition={{ type: "tween", duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {isPending && !shouldReduceLandingEffects && (
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-1 left-[-35%] w-1/3 rounded-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)] blur-sm"
                    animate={{ x: ["0%", "420%"] }}
                    transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
                <LoginButtonMark pending={isPending} reducedMotion={!!reduceMotion} />
                <motion.span
                  animate={
                    isPending && !shouldReduceLandingEffects
                      ? { opacity: [0.72, 1, 0.72] }
                      : { opacity: 1 }
                  }
                  transition={
                    isPending && !shouldReduceLandingEffects
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                >
                  {isPending ? t("auth:redirecting") : t("auth:signInWithGoogle")}
                </motion.span>
              </motion.button>
              <p
                className={cn(
                  "max-w-[360px] px-4 text-sm font-ui leading-relaxed text-slate-100/88 transition-all duration-300",
                  isLoginPromptActive && "text-white"
                )}
                role="status"
                aria-live="polite"
              >
                {loginPromptReason}
              </p>
            </motion.div>

            {import.meta.env.DEV && (
              <motion.div
                className="flex flex-col items-center gap-3 mt-8"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 6 }}
              >
                <div className="flex items-center gap-3 w-full max-w-[400px]">
                  <div className="h-[1px] flex-1 bg-slate-500/30" />
                  <span className="typography-label text-slate-300">
                    {t("auth:devOnly")}
                  </span>
                  <div className="h-[1px] flex-1 bg-slate-500/30" />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-[400px]">
                  <button
                    type="button"
                    onClick={() => handleDebugEnter("admin")}
                    disabled={debugEntering}
                    className="flex-1 rounded-lg border border-slate-500/40 bg-slate-800/40 px-4 py-3 text-sm font-ui font-medium text-slate-200 transition-colors hover:border-slate-300/70 hover:bg-slate-700/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300/50 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {debugEntering ? t("auth:signingIn") : t("auth:signInAsAdmin")}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDebugEnter("user")}
                    disabled={debugEntering}
                    className="flex-1 rounded-lg border border-slate-500/40 bg-slate-800/40 px-4 py-3 text-sm font-ui font-medium text-slate-200 transition-colors hover:border-slate-300/70 hover:bg-slate-700/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300/50 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {debugEntering ? t("auth:signingIn") : t("auth:signInAsLocalUser")}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <motion.div
            className={cn("order-3 lg:col-span-3", isDesktopLanding && "panel-float")}
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 6 }}
          >
            <AnnouncementsWidget onRequireLogin={handleRequireLoginForAnnouncements} />
          </motion.div>
        </div>

        <div className="typography-label absolute bottom-12 left-1/2 hidden -translate-x-1/2 items-center gap-4 whitespace-nowrap text-slate-100 opacity-60 tracking-[0.5em] lg:flex">
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
          {t("dashboard:exploreBeauty")}
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
        </div>
      </main>
    </div>
  );
}
