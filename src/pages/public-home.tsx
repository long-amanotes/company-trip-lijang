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

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=2400&q=80";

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
    fetchBackgroundImages();
  }, []);

  useEffect(() => {
    if (backgroundImages.length <= 1) return;

    const interval = setInterval(() => {
      setNextImageIndex((currentIndexRef.current + 1) % backgroundImages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [backgroundImages.length]);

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

  const images = backgroundImages;
  const useFallback = images.length === 0;
  const currentImageUrl = useFallback
    ? FALLBACK_IMAGE
    : images[currentImageIndex]?.image_url ?? FALLBACK_IMAGE;
  const nextImageUrl =
    images.length > 1 ? images[(currentImageIndex + 1) % images.length].image_url : null;
  const isTransitioning = nextImageIndex !== null;

  const cinematicOverlay =
    "linear-gradient(180deg, rgba(0, 0, 0, 0.74) 0%, rgba(0, 0, 0, 0.86) 100%)";

  return (
    <div className="signin-glass-theme relative min-h-screen overflow-hidden bg-black text-slate-100">
      <div className="absolute top-4 right-4 z-20">
        <LanguageSwitcher />
      </div>
      {/* Hero Background: slow zoom + crossfade; stronger dark overlay so hero takes 60–70% attention */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none hero-vignette">
        <div className="hero-bg-animate absolute inset-0 w-full h-full">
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

      {/* Main Content */}
      <main className="relative z-10 min-h-screen flex items-center justify-center p-4 md:p-8 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 w-full max-w-[1536px] items-start lg:items-center">
          {/* Left: Q&A Widget */}
          <motion.div
            className="order-2 lg:order-1 lg:col-span-3 panel-float"
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 5 }}
          >
            <PublicQnAWidget />
          </motion.div>

          {/* Center: Hero Content */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center justify-center text-center gap-10 py-12 lg:py-0">
            <div className="space-y-6">
              <motion.p
                className="text-cta-gradient font-ui tracking-[0.3em] uppercase text-sm font-black"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 0 }}
              >
                {t("dashboard:tripTitle")}
              </motion.p>
              <motion.h1
                className="font-display text-6xl md:text-8xl lg:text-9xl font-bold leading-[1.05] text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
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
                className="mx-auto h-1 w-52 rounded-full bg-cta-gradient shadow-[0_0_20px_rgba(255,255,255,0.18)]"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 2 }}
              />
              <motion.p
                className="font-ui text-lg md:text-xl text-slate-200/90 max-w-[520px] mx-auto leading-relaxed font-light"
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
                  "group relative flex items-center gap-4 rounded-xl bg-cta-gradient px-10 py-6 font-ui text-lg font-black text-slate-950 h-auto shadow-[0_8px_32px_rgba(255,255,255,0.12)] hover:shadow-[0_12px_40px_rgba(255,255,255,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:pointer-events-none disabled:opacity-70 transition-all duration-300",
                  isLoginPromptActive &&
                    "scale-[1.02] ring-4 ring-white/20 shadow-[0_14px_52px_rgba(255,255,255,0.22)] lg:scale-105 lg:ring-white/35"
                )}
                whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={{ type: "tween", duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {isPending && !reduceMotion && (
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
                    isPending && !reduceMotion
                      ? { opacity: [0.72, 1, 0.72] }
                      : { opacity: 1 }
                  }
                  transition={
                    isPending && !reduceMotion
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                >
                  {isPending ? t("auth:redirecting") : t("auth:signInWithGoogle")}
                </motion.span>
              </motion.button>
              <p
                className={cn(
                  "max-w-[360px] px-4 text-sm font-ui leading-relaxed text-slate-200/80 transition-all duration-300",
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
                  <span className="text-[10px] font-ui tracking-[0.2em] uppercase text-slate-400 font-semibold">
                    {t("auth:devOnly")}
                  </span>
                  <div className="h-[1px] flex-1 bg-slate-500/30" />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-[400px]">
                  <button
                    type="button"
                    onClick={() => handleDebugEnter("admin")}
                    disabled={debugEntering}
                    className="flex-1 px-4 py-3 rounded-lg border border-slate-500/40 bg-slate-800/40 text-slate-300 text-sm font-ui font-medium hover:bg-slate-700/50 hover:border-slate-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                  >
                    {debugEntering ? t("auth:signingIn") : t("auth:signInAsAdmin")}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDebugEnter("user")}
                    disabled={debugEntering}
                    className="flex-1 px-4 py-3 rounded-lg border border-slate-500/40 bg-slate-800/40 text-slate-300 text-sm font-ui font-medium hover:bg-slate-700/50 hover:border-slate-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                  >
                    {debugEntering ? t("auth:signingIn") : t("auth:signInAsLocalUser")}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: Announcements Widget */}
          <motion.div
            className="order-3 lg:col-span-3 panel-float"
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 6 }}
          >
            <AnnouncementsWidget onRequireLogin={handleRequireLoginForAnnouncements} />
          </motion.div>
        </div>

        {/* Bottom Decoration */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-4 opacity-40 font-ui text-[10px] tracking-[0.5em] uppercase text-white whitespace-nowrap">
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
          {t("dashboard:exploreBeauty")}
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
        </div>
      </main>
    </div>
  );
}
