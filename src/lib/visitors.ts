import "server-only";
import { createHash } from "node:crypto";
import { createSupabaseGuestClient } from "@/lib/supabase/server";

/**
 * Visitor limits and expiry for invitations.
 *
 * Each invitation has a package level (plan_level 1–3) whose visitor limit comes from plan_limits,
 * or its own visitor_limit, and may have an expiry date. A "visitor" is a browser (an id the server
 * issues in an httpOnly cookie) or a guest with a personal link. Personal links always open, and a
 * browser that has visited before always comes back in; a new browser is turned away only once the
 * limit is reached. Showcase demos are never limited.
 */

export const VISITOR_COOKIE = "td_v";
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TOKEN_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type Access = "open" | "expired" | "full";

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
    return state === "expired" || state === "full" ? state : "open";
  } catch {
    return "open";
  }
}
