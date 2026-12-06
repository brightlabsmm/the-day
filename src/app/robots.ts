import type { MetadataRoute } from "next";
import { SITE_URL as SITE } from "@/lib/site";

/**
 * Crawl the public pages; keep the admin and developer previews out. Invitations (/w, /g) stay crawlable
 * only so search engines can read their own "noindex", which keeps them out of results.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dev/"] },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
