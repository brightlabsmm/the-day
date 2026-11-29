import type { MetadataRoute } from "next";
import { SITE_URL as SITE } from "@/lib/site";

/** The public pages search engines should know about. Invitations are private and never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/showcase`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/pricing`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
