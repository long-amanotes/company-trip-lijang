import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://example.supabase.co";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "public-anon-key-placeholder";

export const isSupabaseConfigured =
  !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseClient = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
  db: {
    schema: "public"
  },
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});
