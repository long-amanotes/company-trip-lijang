import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useInvalidateAuthStore, useLogin } from "@refinedev/core";
import { useNavigate } from "react-router";

import { CountdownTimer } from "@/components/landing/countdown-timer";
import { PublicQnAWidget } from "@/components/landing/public-qna-widget";
import { AnnouncementsWidget } from "@/components/landing/announcements-widget";
import { setDebugRole } from "@/providers/auth-provider";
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

export function PublicHomePage() {
  const [backgroundImages, setBackgroundImages] = useState<LandingMedia[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [nextImageIndex, setNextImageIndex] = useState<number | null>(null);
  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentImageIndex;
  const reduceMotion = useReducedMotion();
  const fadeUp = getFadeUp(!!reduceMotion);
  const { mutate: login, isPending } = useLogin();
  const navigate = useNavigate();
  const invalidateAuthStore = useInvalidateAuthStore();
  const [debugEntering, setDebugEntering] = useState(false);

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
      setDebugRole(role);
      await invalidateAuthStore();
      navigate(role === "admin" ? "/admin" : "/dashboard", { replace: true });
    } finally {
      setDebugEntering(false);
    }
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
    "linear-gradient(180deg, rgba(5, 10, 25, 0.75) 0%, rgba(5, 10, 25, 0.85) 100%)";

  return (
    <div className="signin-glass-theme min-h-screen bg-[#0a0a14] text-slate-100 relative overflow-hidden">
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
                Amanotes Lijiang Trip 2026
              </motion.p>
              <motion.h1
                className="font-display text-6xl md:text-8xl lg:text-9xl font-bold leading-[1.05] text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                initial={fadeUp.initial}
                animate={fadeUp.animate}
                transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 1 }}
              >
                Ready for
                <br />
                Lijiang?
              </motion.h1>
              <motion.div
                className="mx-auto h-1 w-52 rounded-full bg-cta-gradient shadow-[0_0_20px_rgba(255,106,92,0.35)]"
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
                Your personal trip dashboard is almost ready. We're finalizing the details for your
                legendary adventure.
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
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={{ ...fadeUp.transition, delay: reduceMotion ? 0 : stagger * 5 }}
            >
              <motion.button
                type="button"
                onClick={() => login({})}
                disabled={isPending}
                className="group relative flex items-center gap-4 bg-cta-gradient text-white font-ui font-black px-10 py-6 rounded-xl text-lg h-auto shadow-[0_8px_32px_rgba(255,77,148,0.25)] hover:shadow-[0_12px_40px_rgba(255,106,92,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:opacity-70 disabled:pointer-events-none"
                whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={{ type: "tween", duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                  <img
                    src={GOOGLE_LOGO_SVG}
                    alt="Google"
                    className="w-5 h-5"
                  />
                </span>
                <span>{isPending ? "Redirecting..." : "Sign in with Google"}</span>
              </motion.button>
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
                    Development Only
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
                    {debugEntering ? "Entering…" : "Enter as Admin"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDebugEnter("user")}
                    disabled={debugEntering}
                    className="flex-1 px-4 py-3 rounded-lg border border-slate-500/40 bg-slate-800/40 text-slate-300 text-sm font-ui font-medium hover:bg-slate-700/50 hover:border-slate-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                  >
                    {debugEntering ? "Entering…" : "Enter as Normal User"}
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
            <AnnouncementsWidget />
          </motion.div>
        </div>

        {/* Bottom Decoration */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-4 opacity-40 font-ui text-[10px] tracking-[0.5em] uppercase text-white whitespace-nowrap">
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
          Explore the beauty of China
          <span className="w-12 h-[1px] bg-cta-gradient"></span>
        </div>
      </main>
    </div>
  );
}
