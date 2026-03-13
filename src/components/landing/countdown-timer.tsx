import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@/shared/hooks/use-media-query";

const TRIP_START = new Date("2026-04-14T00:00:00+07:00").getTime();

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  hasStarted: boolean;
}

function calculateCountdown(): CountdownValues {
  const now = Date.now();
  const distance = TRIP_START - now;

  if (distance <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, hasStarted: true };
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((distance / 1000 / 60) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  return { days, hours, minutes, seconds, hasStarted: false };
}

export function CountdownTimer() {
  const { t } = useTranslation("dashboard");
  const [countdown, setCountdown] = useState<CountdownValues>(calculateCountdown);
  const reduceMotion = useReducedMotion();
  const isCompactMobile = useMediaQuery("(max-width: 640px)");
  const shouldAnimateDigits = !reduceMotion && !isCompactMobile;

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(calculateCountdown());
    }, isCompactMobile ? 60_000 : 1000);

    return () => clearInterval(interval);
  }, [isCompactMobile]);

  if (countdown.hasStarted) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="font-display text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
          {t("countdown.tripStarted")}
        </h2>
        <p className="font-ui text-xl md:text-2xl text-slate-100">
          {t("countdown.welcomeToLijiang")}
        </p>
      </div>
    );
  }

  const cardClass =
    "glass-dark flex items-center justify-center rounded-xl border border-white/20 shadow-[0_12px_48px_rgba(0,0,0,0.4)] w-16 h-[5.25rem] sm:w-20 sm:h-24 md:w-24 md:h-28 lg:w-28 lg:h-32 xl:w-32 xl:h-[8.5rem] overflow-hidden";
  const valueClass = "font-black text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl";
  const labelClass = "typography-label text-slate-200 sm:text-xs";

  const rollEase = [0.25, 0.46, 0.45, 0.94] as const;
  const secondsDuration = 0.24;
  const otherDuration = 0.28;
  const rollDistance = 20;

  function CountdownValueLayout({
    value,
    duration
  }: {
    value: number;
    duration: number;
  }) {
    if (!shouldAnimateDigits) {
      return <span className={valueClass}>{value}</span>;
    }
    return (
      <span
        className="relative flex items-center justify-center overflow-hidden min-w-[1ch] w-full"
        style={{ minHeight: "2.2em", contain: "layout" }}
      >
        <span className={`invisible ${valueClass} pointer-events-none`} aria-hidden>
          {value}
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={value}
            className={`absolute flex items-center justify-center left-0 right-0 ${valueClass}`}
            style={{ top: "50%", marginTop: "-0.5em" }}
            initial={{ opacity: 0, y: rollDistance }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.35, y: -rollDistance }}
            transition={{ duration, ease: rollEase }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-5 lg:gap-7 xl:gap-10 font-ui">
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <div className={cardClass}>
          <CountdownValueLayout value={countdown.days} duration={otherDuration} />
        </div>
        <span className={labelClass}>{t("countdown.days")}</span>
      </div>
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <div className={cardClass}>
          <CountdownValueLayout value={countdown.hours} duration={otherDuration} />
        </div>
        <span className={labelClass}>{t("countdown.hours")}</span>
      </div>
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <div className={cardClass}>
          <CountdownValueLayout value={countdown.minutes} duration={otherDuration} />
        </div>
        <span className={labelClass}>{t("countdown.mins")}</span>
      </div>
      {!isCompactMobile && (
        <div className="flex flex-col items-center gap-2 sm:gap-3">
          <div className={cardClass}>
            <CountdownValueLayout value={countdown.seconds} duration={secondsDuration} />
          </div>
          <span className={labelClass}>{t("countdown.secs")}</span>
        </div>
      )}
    </div>
  );
}
