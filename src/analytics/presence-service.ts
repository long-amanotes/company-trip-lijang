import { supabaseClient } from "@/utility/supabase-client";

const HEARTBEAT_INTERVAL_MS = 30_000;
const TTL_SECONDS = 90;

export type PresenceContext = {
  post_id?: string | null;
  profile_id?: string | null;
  question_id?: string | null;
};

export type ActiveView = {
  user_id: string;
  page_path: string;
  page_label: string | null;
  context: PresenceContext;
  last_seen_at: string;
};

export type PresenceEntry = ActiveView & {
  display_name: string | null;
  avatar_url: string | null;
  email: string;
};

/** Map a pathname to a human-readable label and granular context ids. */
export function parsePresenceContext(pathname: string): {
  page_path: string;
  page_label: string;
  context: PresenceContext;
} {
  // /posts/:postId
  const postMatch = pathname.match(/^\/posts\/([^/?#]+)/);
  if (postMatch) {
    return {
      page_path: pathname,
      page_label: "Post",
      context: { post_id: postMatch[1] },
    };
  }

  // /profile/:profileId
  const profileMatch = pathname.match(/^\/profile\/([^/?#]+)/);
  if (profileMatch) {
    return {
      page_path: pathname,
      page_label: "Profile",
      context: { profile_id: profileMatch[1] },
    };
  }

  // /profile (own)
  if (pathname === "/profile") {
    return { page_path: pathname, page_label: "Profile", context: {} };
  }

  if (pathname.startsWith("/dashboard")) {
    return { page_path: pathname, page_label: "Dashboard", context: {} };
  }

  if (pathname.startsWith("/announcements")) {
    return { page_path: pathname, page_label: "Announcements", context: {} };
  }

  if (pathname.startsWith("/journey")) {
    return { page_path: pathname, page_label: "Journey", context: {} };
  }

  if (pathname.startsWith("/weather")) {
    return { page_path: pathname, page_label: "Weather", context: {} };
  }

  if (pathname.startsWith("/flights")) {
    return { page_path: pathname, page_label: "Flights", context: {} };
  }

  if (pathname.startsWith("/schedule")) {
    return { page_path: pathname, page_label: "Schedule", context: {} };
  }

  if (pathname.startsWith("/info")) {
    return { page_path: pathname, page_label: "Info", context: {} };
  }

  if (pathname.startsWith("/qna")) {
    return { page_path: pathname, page_label: "Q&A", context: {} };
  }

  if (pathname.startsWith("/admin")) {
    const sub = pathname.replace(/^\/admin\/?/, "") || "overview";
    const label = sub
      .split("/")
      .map(s => s.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()))
      .join(" › ");
    return { page_path: pathname, page_label: `Admin › ${label}`, context: {} };
  }

  return {
    page_path: pathname,
    page_label: pathname.replace(/^\//, "").replaceAll("/", " › ") || "Home",
    context: {},
  };
}

/** Upsert the authenticated user's current view. No-op when not logged in. */
export async function upsertPresence(pathname: string): Promise<void> {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) return;

  const { page_path, page_label, context } = parsePresenceContext(pathname);

  await supabaseClient.from("user_active_views").upsert(
    {
      user_id: user.id,
      page_path,
      page_label,
      context,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
}

/** Query all active views (last_seen_at within TTL_SECONDS), joined with profiles. Admin only. */
export async function fetchPresence(): Promise<PresenceEntry[]> {
  const cutoff = new Date(Date.now() - TTL_SECONDS * 1000).toISOString();

  const { data, error } = await supabaseClient
    .from("user_active_views")
    .select("user_id, page_path, page_label, context, last_seen_at, profiles!user_active_views_user_id_fkey(display_name, avatar_url, email)")
    .gte("last_seen_at", cutoff)
    .order("last_seen_at", { ascending: false });

  if (error || !data) return [];

  return data.map(row => {
    const profile = row.profiles as { display_name: string | null; avatar_url: string | null; email: string } | null;
    return {
      user_id: row.user_id,
      page_path: row.page_path,
      page_label: row.page_label,
      context: (row.context ?? {}) as PresenceContext,
      last_seen_at: row.last_seen_at,
      display_name: profile?.display_name ?? null,
      avatar_url: profile?.avatar_url ?? null,
      email: profile?.email ?? "",
    };
  });
}

/** Fetch active viewers for a specific page path or context id. */
export async function fetchPresenceForPage(
  filter: { page_path?: string; post_id?: string; profile_id?: string; question_id?: string },
): Promise<PresenceEntry[]> {
  const cutoff = new Date(Date.now() - TTL_SECONDS * 1000).toISOString();

  let query = supabaseClient
    .from("user_active_views")
    .select("user_id, page_path, page_label, context, last_seen_at, profiles!user_active_views_user_id_fkey(display_name, avatar_url, email)")
    .gte("last_seen_at", cutoff);

  if (filter.page_path) {
    query = query.eq("page_path", filter.page_path);
  } else if (filter.post_id) {
    query = query.eq("context->>post_id", filter.post_id);
  } else if (filter.profile_id) {
    query = query.eq("context->>profile_id", filter.profile_id);
  } else if (filter.question_id) {
    query = query.eq("context->>question_id", filter.question_id);
  }

  const { data, error } = await query.order("last_seen_at", { ascending: false });
  if (error || !data) return [];

  return data.map(row => {
    const profile = row.profiles as { display_name: string | null; avatar_url: string | null; email: string } | null;
    return {
      user_id: row.user_id,
      page_path: row.page_path,
      page_label: row.page_label,
      context: (row.context ?? {}) as PresenceContext,
      last_seen_at: row.last_seen_at,
      display_name: profile?.display_name ?? null,
      avatar_url: profile?.avatar_url ?? null,
      email: profile?.email ?? "",
    };
  });
}

export { HEARTBEAT_INTERVAL_MS, TTL_SECONDS };
