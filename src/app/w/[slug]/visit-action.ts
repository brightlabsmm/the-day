"use server";

import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { sendLimitAlerts } from "@/lib/admin/telegram-alerts";
import { VISITOR_COOKIE, ipRateKey, isShowcase, newVisitorId, validToken, validVisitorId } from "@/lib/visitors";

/** New visitors one network may register per 10 minutes. A whole wedding venue on one Wi-Fi fits easily. */
const PER_IP = 120;
const WINDOW_SECONDS = 600;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Counts this browser (or personal-link guest) as a visitor of the invitation. Called once, on the
 * guest's first tap, scroll or key press, so link-preview bots are never counted. The browser id is
 * issued here in an httpOnly cookie, so a page script cannot choose it, and each network is rate
 * limited before anything is written. Every failure is silent: counting never blocks a guest.
 */
export async function countVisit(slug: string, token: string | null): Promise<void> {
  if (!SLUG_RE.test(slug) || slug.length > 60 || isShowcase(slug)) return;
  const db = createSupabaseServiceClient();
  if (!db) return; // SUPABASE_SECRET_KEY not configured: visit counting is off.

  const jar = await cookies();
  let visitor = validVisitorId(jar.get(VISITOR_COOKIE)?.value);
  if (!visitor) {
    visitor = newVisitorId();
    jar.set(VISITOR_COOKIE, visitor, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  try {
    const { data: allowed } = await db.rpc("take_rate", { p_key: ipRateKey(ip), p_limit: PER_IP, p_window_seconds: WINDOW_SECONDS });
    if (!allowed) return;
    await db.rpc("register_invitation_visit", { p_slug: slug, p_token: validToken(token), p_visitor: visitor });
    // A new visitor may have crossed a limit: tell the admins on Telegram, after the response.
    after(sendLimitAlerts);
  } catch {
    // Counting is best effort.
  }
}
