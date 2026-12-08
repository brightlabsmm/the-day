import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { invitationTitle } from "@/lib/occasion";
import { SITE_URL } from "@/lib/site";

/*
 * Sends the admin limit notifications (75 % / 100 % of visitors or RSVPs) to a Telegram chat.
 *
 * The database writes one admin_notifications row when a count crosses a threshold. After a visit or
 * RSVP the server calls sendLimitAlerts(), which claims the rows not yet sent (stamping
 * telegram_sent_at in the same update, so two requests never send one row twice), posts each to
 * Telegram, and clears the stamp again if Telegram refuses, so the next call retries it.
 *
 * Off unless TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set (and SUPABASE_SECRET_KEY, for the
 * service client). Every failure is silent: an alert must never break a guest's visit or reply.
 */

const KIND_TEXT: Record<string, string> = {
  visitors_75: "has reached 75% of its visitor limit",
  visitors_100: "has reached its visitor limit",
  rsvps_75: "has reached 75% of its RSVP limit",
  rsvps_100: "has reached its RSVP limit",
};

/** At most this many per call; anything left goes with the next visit or RSVP. */
const BATCH = 10;

type Alert = { kind: string; count: number; limit_at: number; title: string; slug: string };

/** The message text for one notification. Plain text, so names need no escaping. */
export function alertText({ kind, count, limit_at, title, slug }: Alert, site = SITE_URL): string {
  const what = KIND_TEXT[kind] ?? `crossed a limit (${kind})`;
  return [
    `The Day: "${title || slug}" ${what}.`,
    `${count.toLocaleString("en-US")} of ${limit_at.toLocaleString("en-US")}.`,
    "It stays open for guests. Raise the limit or change the package in the admin:",
    `${site}/admin/weddings/${slug}/details`,
  ].join("\n");
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

async function postToTelegram(text: string): Promise<boolean> {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  });
  return res.ok;
}

export async function sendLimitAlerts(): Promise<void> {
  if (!telegramConfigured()) return;
  const db = createSupabaseServiceClient();
  if (!db) return;

  try {
    const { data: pending } = await db
      .from("admin_notifications")
      .select("id")
      .is("telegram_sent_at", null)
      .order("created_at")
      .limit(BATCH);
    if (!pending?.length) return;

    // Claim: only rows still unsent come back, so a parallel call gets the others (or none).
    const { data: claimed } = await db
      .from("admin_notifications")
      .update({ telegram_sent_at: new Date().toISOString() })
      .in("id", pending.map((p) => p.id))
      .is("telegram_sent_at", null)
      .select("id, wedding_id, kind, count, limit_at");
    if (!claimed?.length) return;

    const { data: weddings } = await db
      .from("weddings")
      .select("id, slug, partner_one_name, partner_two_name, cover_text")
      .in("id", [...new Set(claimed.map((c) => c.wedding_id))]);
    const byId = new Map((weddings ?? []).map((w) => [w.id, w]));

    for (const n of claimed) {
      const w = byId.get(n.wedding_id);
      let sent = false;
      try {
        sent = await postToTelegram(
          alertText({ kind: n.kind, count: n.count, limit_at: n.limit_at, slug: w?.slug ?? n.wedding_id, title: w ? invitationTitle(w, "en") : "" }),
        );
      } catch {
        sent = false;
      }
      if (!sent) await db.from("admin_notifications").update({ telegram_sent_at: null }).eq("id", n.id);
    }
  } catch {
    // Best effort.
  }
}
