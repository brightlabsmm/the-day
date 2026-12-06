"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "../auth";
import { fail, ok, type ActionResult } from "../schemas";

/*
 * Two-step sign-in for the admin with an authenticator app (TOTP: Google Authenticator, 1Password,
 * Microsoft Authenticator...). Once an admin has set it up, every sign-in asks for the 6-digit code,
 * and the database's is_admin() refuses a session that has not given it.
 */

const CODE_RE = /^\d{6}$/;
const code = (form: FormData) => String(form.get("code") ?? "").replace(/\s+/g, "");

/** After the password, the code from the authenticator app (on /admin/mfa). */
export async function verifyMfa(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/admin/login");
  if (!CODE_RE.test(code(form))) return fail("Enter the 6-digit code from your authenticator app.");
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp[0];
  if (!factor) redirect("/admin");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code(form) });
  if (error) return fail("That code is not right. Check the time on your phone and try the newest code.");
  redirect("/admin");
}

export type Enrollment = { factorId: string; qr: string; secret: string } | { error: string };

/** Starts setting up an authenticator app: returns the QR code to scan. Clears any half-finished set-up first. */
export async function startEnrollment(): Promise<Enrollment> {
  const { supabase } = await requireAdmin();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  if (factors?.totp.length) return { error: "An authenticator app is already set up." };
  for (const f of factors?.all ?? []) {
    if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `The Day admin ${new Date().toISOString().slice(0, 16)}` });
  if (error || !data) return { error: `Could not start: ${error?.message ?? "unknown error"}` };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

/** Finishes set-up with the first code the app shows. From then on, sign-in asks for a code. */
export async function confirmEnrollment(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const factorId = String(form.get("factorId") ?? "");
  if (!factorId) return fail("Start again: the set-up was not found.");
  if (!CODE_RE.test(code(form))) return fail("Enter the 6-digit code from your authenticator app.");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code(form) });
  if (error) return fail("That code is not right. Check the time on your phone and try the newest code.");
  revalidatePath("/admin/security");
  return ok("Two-step sign-in is on.");
}

/** Turns two-step sign-in off (needs a session that already passed it). */
export async function removeMfa(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const factorId = String(form.get("factorId") ?? "");
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return fail(`Could not turn it off: ${error.message}`);
  revalidatePath("/admin/security");
  return ok("Two-step sign-in is off.");
}
