import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "./auth";
import { SITE_URL } from "@/lib/site";

/**
 * The wedding for an admin page, read once per request: the layout's header and the page below it
 * share the same read. Shows the 404 page when no wedding has that link code.
 */
export const getWedding = cache(async (slug: string) => {
  const { supabase } = await requireAdmin();
  const { data: wedding } = await supabase.from("weddings").select("*").eq("slug", slug).maybeSingle();
  if (!wedding) notFound();
  return { supabase, wedding };
});

/** The gift campaign for an admin page, read once per request. */
export const getCampaign = cache(async (slug: string) => {
  const { supabase } = await requireAdmin();
  const { data: campaign } = await supabase.from("gift_campaigns").select("*").eq("slug", slug).maybeSingle();
  if (!campaign) notFound();
  return { supabase, campaign };
});

export const siteUrl = () => SITE_URL;

/** A date and time in the given zone, e.g. "13 Feb 2027, 11:30". */
export const formatWhen = (iso: string, timeZone = "Asia/Yangon") =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(iso));

/** Effective photo limit for a wedding (its own override, or its plan level's limit; null = unlimited). */
export async function effectivePhotoLimit(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  wedding: { plan_level: number; photo_limit?: number | null },
): Promise<number | null> {
  if (wedding.photo_limit != null) return wedding.photo_limit;
  const { data, error } = await supabase.from("plan_limits").select("photo_limit").eq("level", wedding.plan_level).maybeSingle();
  // Fall back to 8 only if the photo_limit column/table does not exist yet on an older database.
  if (error || !data) return 8;
  return data.photo_limit;
}
