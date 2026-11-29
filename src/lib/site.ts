import { BRAND_URL } from "@/components/site-chrome";

/**
 * The site's public address, used for canonical links, the sitemap, robots.txt, structured data
 * and the share links in the admin. The production deployment always uses the brand domain
 * (whatever NEXT_PUBLIC_SITE_URL says), so search engines never treat the vercel.app address as
 * the main one. Preview deployments and local development use NEXT_PUBLIC_SITE_URL, or localhost.
 */
export const SITE_URL = process.env.VERCEL_ENV === "production" ? BRAND_URL : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
