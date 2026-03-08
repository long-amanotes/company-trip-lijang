import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPresence, type PresenceEntry } from "@/analytics/presence-service";

const POLL_INTERVAL_MS = 15_000;

export type PresenceGroup = {
  page_path: string;
  page_label: string | null;
  viewers: PresenceEntry[];
};

function groupByPage(entries: PresenceEntry[]): PresenceGroup[] {
  const map = new Map<string, PresenceGroup>();
  for (const entry of entries) {
    const existing = map.get(entry.page_path);
    if (existing) {
      existing.viewers.push(entry);
    } else {
      map.set(entry.page_path, {
        page_path: entry.page_path,
        page_label: entry.page_label,
        viewers: [entry],
      });
    }
  }
  // Sort groups by viewer count desc
  return [...map.values()].sort((a, b) => b.viewers.length - a.viewers.length);
}

export function usePresence() {
  const [entries, setEntries] = useState<PresenceEntry[]>([]);
  const [groups, setGroups] = useState<PresenceGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const isMountedRef = useRef(true);

  const refresh = useCallback(async () => {
    const data = await fetchPresence();
    if (!isMountedRef.current) return;
    setEntries(data);
    setGroups(groupByPage(data));
    setLastRefreshed(new Date());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void refresh();

    const id = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    return () => {
      isMountedRef.current = false;
      clearInterval(id);
    };
  }, [refresh]);

  return { entries, groups, isLoading, lastRefreshed, refresh };
}
