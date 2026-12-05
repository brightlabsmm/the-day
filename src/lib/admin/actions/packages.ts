"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../auth";
import { fail, ok, text, type ActionResult } from "../schemas";
import { dbFail, ownerOnly } from "./context";

/** Updates a package level's name, visitor limit, and image max limit (owners only). */
export async function savePlanLimit(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, role } = await requireAdmin();
  if (role !== "owner") return ownerOnly("change package limits");

  const level = Number(form.get("level"));
  if (![1, 2, 3].includes(level)) return fail("Unknown package level.");

  const name = text(form, "name", 60) || null;

  const visitorText = text(form, "visitor_limit", 9);
  const visitorLimit = visitorText ? Number(visitorText) : null;
  if (visitorLimit !== null && (!Number.isInteger(visitorLimit) || visitorLimit < 1)) {
    return fail("The visitor limit must be a whole number above 0, or empty for unlimited.");
  }

  const photoText = text(form, "photo_limit", 6);
  const photoLimit = photoText ? Number(photoText) : null;
  if (photoLimit !== null && (!Number.isInteger(photoLimit) || photoLimit < 1)) {
    return fail("The image max limit must be a whole number above 0, or empty for unlimited.");
  }

  const { error } = await supabase
    .from("plan_limits")
    .upsert({ level, name, visitor_limit: visitorLimit, photo_limit: photoLimit }, { onConflict: "level" });
  if (error) return dbFail(error, "save the package");

  revalidatePath("/admin/packages");
  revalidatePath("/admin");
  revalidatePath("/admin/weddings/[slug]/details", "page");
  revalidatePath("/admin/weddings/[slug]/media", "page");
  return ok(`Level ${level} saved`);
}
