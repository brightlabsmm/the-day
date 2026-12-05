import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Service-role client, for the few server-only calls guests must not make directly (counting
 * visits, rate limiting). It bypasses row level security, so it never leaves the server and is used
 * only for named functions. Returns null when SUPABASE_SECRET_KEY is not configured, so the features
 * that need it switch themselves off instead of failing.
 */
export function createSupabaseServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
