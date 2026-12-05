import "server-only";
import { createHash } from "node:crypto";
import { createSupabaseGuestClient } from "@/lib/supabase/server";

/**
 * Visitor limits and expiry for invitations.
 *
 * Each invitation has a package level (plan_level 1–3) whose visitor limit comes from plan_limits,
 * or its own visitor_limit, and may have a closing date. A "visitor" is a device (an id the server
 * issues in an httpOnly cookie) or a guest with a personal link. Reaching the limit never turns
 * anyone away: admins are notified at 75 % and 100 % instead (admin_notifications). After the
 * closing date the invitation is closed to guests until an admin reopens it. Showcase demos are
 * never counted.
 */

export const VISITOR_COOKIE = "td_v";
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TOKEN_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type Access = "open" | "expired";

export const isShowcase = (slug: string) => slug.startsWith("showcase-");

export const validVisitorId = (v: string | undefined): string | undefined => (v && ID_RE.test(v) ? v : undefined);
export const validToken = (t: string | null | undefined): string | undefined => (t && TOKEN_RE.test(t) && t.length <= 64 ? t : undefined);

/** A new browser id: 32 URL-safe characters. */
export const newVisitorId = () => crypto.randomUUID().replaceAll("-", "");

/** The rate-limit key for a client IP: hashed, so no address is stored. */
export const ipRateKey = (ip: string) => `visit:ip:${createHash("sha256").update(ip).digest("base64url").slice(0, 32)}`;

/**
 * Whether this visitor may open the invitation. Any error answers "open": a guest is never turned
 * away because a check failed.
 */
export async function invitationAccess(slug: string, token: string | undefined, visitor: string | undefined): Promise<Access> {
  if (isShowcase(slug)) return "open";
  try {
    const { data, error } = await createSupabaseGuestClient().rpc("check_invitation_access", {
      p_slug: slug,
      p_token: validToken(token),
      p_visitor: validVisitorId(visitor),
    });
    if (error) return "open";
    const state = (data as { state?: string } | null)?.state;
    return state === "expired" ? "expired" : "open";
  } catch {
    return "open";
  }
}

/** The current link code for an earlier one (after an owner changed the link), or null. */
export async function currentSlugFor(slug: string): Promise<string | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) return null;
  try {
    const { data } = await createSupabaseGuestClient().rpc("resolve_wedding_alias", { p_slug: slug });
    return typeof data === "string" && data !== slug ? data : null;
  } catch {
    return null;
  }
}
