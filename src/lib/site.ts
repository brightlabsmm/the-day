import { BRAND_URL } from "@/components/site-chrome";

/**
 * The site's public address, used for canonical links, the sitemap, robots.txt, structured data
 * and the share links in the admin. The production deployment always uses the brand domain
 * (whatever NEXT_PUBLIC_SITE_URL says), so search engines never treat the vercel.app address as
 * the main one. Preview deployments and local development use NEXT_PUBLIC_SITE_URL, or localhost.
 */
export const SITE_URL = process.env.VERCEL_ENV === "production" ? BRAND_URL : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

/**
 * Where couples' invitations are shared from. Set NEXT_PUBLIC_INVITE_ORIGIN (for example
 * https://invite.example.com) to give invitations their own address: links then read
 * <origin>/<link-code>, the proxy maps them to /w/<link-code>, and the showcase loads its live
 * previews from there. Unset, invitations stay at <site>/w/<link-code>, and old /w links keep
 * working either way.
 */
export const INVITE_ORIGIN = (process.env.NEXT_PUBLIC_INVITE_ORIGIN ?? "").replace(/\/$/, "");

/** The link to share for an invitation, with an optional query (?g=token, &lang=…). */
export function invitationUrl(slug: string, query = ""): string {
  const q = query && !query.startsWith("?") ? `?${query}` : query;
  return INVITE_ORIGIN ? `${INVITE_ORIGIN}/${slug}${q}` : `${SITE_URL}/w/${slug}${q}`;
}

/** Link codes that would clash with a page or folder on the invitation address. */
export const RESERVED_SLUGS = new Set(["admin", "w", "g", "api", "dev", "showcase", "pricing", "landing", "brand", "backgrounds", "new"]);
