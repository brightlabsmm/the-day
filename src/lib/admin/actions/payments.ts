"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../auth";
import { formFile, processImage } from "../uploads";
import { localInputToIso } from "../forms";
import { fail, Id, ok, text, type ActionResult } from "../schemas";
import { dbFail, ownerOnly, refreshWedding, weddingFromForm } from "./context";

/** Screenshots of transfers; private bucket, read through signed links. */
const PROOFS = "payment-proofs";

const Payment = z.object({
  amount: z.coerce.number().min(0).max(1e12),
  currency: z.enum(["MMK", "USD"]),
  method: z.enum(["kbzpay", "wavepay", "ayapay", "cbpay", "bank", "cash", "stripe", "other"]),
  status: z.enum(["pending", "succeeded", "refunded", "failed"]),
});

/**
 * Records a payment (owners only): amount, currency, method, when, a note and an optional
 * screenshot. A deposit and the rest are two payments. The screenshot is re-encoded (which strips
 * location data) and stored privately.
 */
export async function addPayment(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const ctx = await weddingFromForm(form);
  if (ctx.error) return ctx.error;
  if (ctx.role !== "owner") return ownerOnly("record payments");
  const { supabase, wedding } = ctx;
  const parsed = Payment.safeParse({
    amount: String(form.get("amount") ?? "").replace(/[,\s]/g, ""),
    currency: form.get("currency"),
    method: form.get("method"),
    status: form.get("status") ?? "succeeded",
  });
  if (!parsed.success) return fail("Enter the amount and choose the currency and how it was paid.");
  const when = text(form, "paid_at", 20);
  const paidAt = when ? localInputToIso(when, wedding.timezone) : new Date().toISOString();
  if (!paidAt) return fail("That payment date could not be read.");

  let proofPath: string | null = null;
  const file = formFile(form, "proof");
  if (file) {
    const img = await processImage(file, 2000, "webp");
    if (!img) return fail("The screenshot could not be read as an image.");
    proofPath = `${wedding.id}/${crypto.randomUUID()}.webp`;
    const up = await supabase.storage.from(PROOFS).upload(proofPath, img.buffer, { contentType: img.contentType });
    if (up.error) return dbFail(up.error, "upload the screenshot");
  }

  const { error } = await supabase.from("payments").insert({
    wedding_id: wedding.id,
    ...parsed.data,
    paid_at: paidAt,
    note: text(form, "note", 500) || null,
    proof_path: proofPath,
  });
  if (error) {
    if (proofPath) await supabase.storage.from(PROOFS).remove([proofPath]);
    return dbFail(error, "save the payment");
  }
  refreshWedding();
  return ok("Payment recorded");
}

/** Removes a payment and its screenshot (owners only; kept in the change log). */
export async function deletePayment(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const ctx = await weddingFromForm(form);
  if (ctx.error) return ctx.error;
  if (ctx.role !== "owner") return ownerOnly("delete payments");
  const id = Id.safeParse(form.get("id"));
  if (!id.success) return fail("Unknown payment.");
  const { data: payment } = await ctx.supabase.from("payments").select("proof_path").eq("id", id.data).eq("wedding_id", ctx.wedding.id).maybeSingle();
  if (!payment) return fail("That payment is already gone.");
  const { error } = await ctx.supabase.from("payments").delete().eq("id", id.data);
  if (error) return dbFail(error, "delete the payment");
  if (payment.proof_path) await ctx.supabase.storage.from(PROOFS).remove([payment.proof_path]);
  refreshWedding();
  return ok("Deleted");
}

/** Marks one notification read, or all of them when no id is given. */
export async function markNotificationsRead(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const query = supabase.from("admin_notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  const { error } = id ? await query.eq("id", Number(id)) : await query;
  if (error) return dbFail(error);
  revalidatePath("/admin");
  return ok();
}
