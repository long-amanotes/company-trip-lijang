import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import {
  captureRoutePageView,
  captureSessionStartIfNeeded,
} from "@/analytics/analytics-service";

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

    lastPathRef.current = pathname;
    lastPathStartedAtRef.current = now;
  }, [location.pathname, location.search, location.key, navigationType]);

  return null;
}
