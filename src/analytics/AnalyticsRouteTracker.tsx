import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import {
  captureRoutePageView,
  captureSessionStartIfNeeded,
} from "@/analytics/analytics-service";
import { upsertPresence, HEARTBEAT_INTERVAL_MS } from "@/analytics/presence-service";

export function AnalyticsRouteTracker() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const lastPathRef = useRef<string | null>(null);
  const lastPathStartedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    const pathname = `${location.pathname}${location.search}`;
    if (lastPathRef.current === pathname) {
      return;
    }

    const now = Date.now();
    captureSessionStartIfNeeded(pathname);
    void captureRoutePageView(
      pathname,
      lastPathRef.current,
      lastPathRef.current ? now - lastPathStartedAtRef.current : null,
      `${pathname}:${location.key}`,
    );

    void upsertPresence(location.pathname);

    lastPathRef.current = pathname;
    lastPathStartedAtRef.current = now;
  }, [location.pathname, location.search, location.key, navigationType]);

  // Heartbeat: keep presence alive while user stays on the same page
  useEffect(() => {
    const pathname = location.pathname;

    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        void upsertPresence(pathname);
      }
    }, HEARTBEAT_INTERVAL_MS);

    return () => clearInterval(id);
  }, [location.pathname]);

  return null;
}
