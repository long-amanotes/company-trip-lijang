import { useState, useEffect, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TRIP_START = new Date("2026-04-14T06:00:00+07:00");

function getTimeLeft() {
  const diff = TRIP_START.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const FlipUnit = forwardRef<HTMLDivElement, { value: number; label: string }>(
  ({ value, label }, ref) => {
    const display = String(value).padStart(2, "0");
    return (
      <div ref={ref} className="flex flex-col items-center gap-2">
        <div className="relative glass-card px-4 py-3 sm:px-6 sm:py-4 min-w-[64px] sm:min-w-[88px] flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={display}
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="text-3xl sm:text-5xl font-bold font-display text-primary tabular-nums"
            >
              {display}
            </motion.span>
          </AnimatePresence>
        </div>
        <span className="text-xs sm:text-sm font-body uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
    );
  }
);

FlipUnit.displayName = "FlipUnit";

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex gap-3 sm:gap-5 justify-center">
      <FlipUnit value={timeLeft.days} label="Days" />
      <FlipUnit value={timeLeft.hours} label="Hours" />
      <FlipUnit value={timeLeft.minutes} label="Mins" />
      <FlipUnit value={timeLeft.seconds} label="Secs" />
    </div>
  );
}
