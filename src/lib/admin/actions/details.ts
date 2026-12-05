"use server";

import type { Database } from "@/lib/supabase/database.types";
import { templateFor } from "@/lib/templates";
import { occasionOf } from "@/lib/occasion";
import { dressCodeFromForm, faqFromForm, i18nFromForm, localInputToIso, storyFromForm, tipsFromForm } from "../forms";
import { checked, fail, ok, PAYMENT_STATUSES, Slug, Status, text, type ActionResult, type PaymentStatus } from "../schemas";
import { redirect } from "next/navigation";
import { RESERVED_SLUGS } from "@/lib/site";
import { dbFail, ownerOnly, refreshWedding, weddingFromForm } from "./context";
import { requireAdmin } from "../auth";

/*
 * The Details page is four cards, each saved on its own, so a mistake in one card never blocks
 * the others and only what is on screen is written.
 */

type WeddingUpdate = Database["public"]["Tables"]["weddings"]["Update"];
type Wedding = Database["public"]["Tables"]["weddings"]["Row"];
type Json = Record<string, unknown>;

const asObject = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});

async function update(form: FormData, patch: (wedding: Wedding) => WeddingUpdate | ActionResult): Promise<ActionResult> {
  const ctx = await weddingFromForm(form);
  if (ctx.error) return ctx.error;
  const changes = patch(ctx.wedding);
  if (changes && "ok" in changes) return changes as ActionResult;
  const { error } = await ctx.supabase.from("weddings").update(changes as WeddingUpdate).eq("id", ctx.wedding.id);
  if (error) return dbFail(error);
  refreshWedding();
  return ok();
}

function familySide(form: FormData, side: "partner_one" | "partner_two", before: Json) {
  const lineage = i18nFromForm(form, `${side}_lineage`);
  const credentials = text(form, `${side}_credentials`, 60);
  const rest = { ...before };
  delete rest.lineage;
  delete rest.credentials;
  return { ...rest, ...(Object.keys(lineage).length ? { lineage } : {}), ...(credentials ? { credentials } : {}) };
}

/** Names, monogram and family lineage. */
export async function saveCouple(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return update(form, (w) => {
    const one = i18nFromForm(form, "partner_one_name");
    const two = i18nFromForm(form, "partner_two_name");
    if (!Object.keys(one).length || !Object.keys(two).length) return fail("Both partners need a name in at least one language.");
    const family = asObject(w.family);
    return {
      partner_one_name: one,
      partner_two_name: two,
      monogram: text(form, "monogram", 12) || null,
      family: {
        ...family,
        partner_one: familySide(form, "partner_one", asObject(family.partner_one)),
        partner_two: familySide(form, "partner_two", asObject(family.partner_two)),
      },
    };
  });
}

/** A birthday's name, age line and monogram. Partner two stays empty. */
export async function saveHonoree(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return update(form, (w) => {
    const name = i18nFromForm(form, "partner_one_name");
    if (!Object.keys(name).length) return fail("Enter the name in at least one language.");
    const age = i18nFromForm(form, "age");
    const cover: Json = { ...asObject(w.cover_text), occasion: "birthday" };
    if (Object.keys(age).length) cover.age = age;
    else delete cover.age;
    const contact = text(form, "rsvp_contact", 40);
    if (contact) cover.rsvp_contact = contact;
    else delete cover.rsvp_contact;
    return {
      partner_one_name: name,
      partner_two_name: {},
      monogram: text(form, "monogram", 12) || null,
      cover_text: cover as WeddingUpdate["cover_text"],
    };
  });
}

/**
 * The package the couple bought: its level sets the visitor limit (plan_limits), an optional number
 * overrides it, and an optional date and time (in the wedding's timezone) closes the invitation.
 */
export async function savePackage(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { role } = await requireAdmin();
  if (role !== "owner") return ownerOnly("change a package");
  return update(form, (w) => {
    const level = Number(form.get("plan_level"));
    if (![1, 2, 3].includes(level)) return fail("Choose a package level.");
    const limitText = text(form, "visitor_limit", 9);
    const limit = limitText ? Number(limitText) : null;
    if (limit !== null && (!Number.isInteger(limit) || limit < 1)) return fail("The visitor limit is a whole number above 0, or empty for the package's limit.");
    const photoLimitText = text(form, "photo_limit", 6);
    const photoLimit = photoLimitText ? Number(photoLimitText) : null;
    if (photoLimit !== null && (!Number.isInteger(photoLimit) || photoLimit < 1)) {
      return fail("The image max limit is a whole number above 0, or empty for the package's limit.");
    }
    const expiresText = text(form, "expires_at", 20);
    const expires = expiresText ? localInputToIso(expiresText, w.timezone) : null;
    if (expiresText && !expires) return fail("That closing date and time could not be read.");
    const payment = String(form.get("payment_status") ?? "");
    if (!PAYMENT_STATUSES.includes(payment as PaymentStatus)) return fail("Choose a payment status.");
    const note = text(form, "payment_note", 500) || null;
    // Stamp the first time it is marked paid; clear it if it is no longer paid.
    const paidAt = payment === "paid" ? (w.payment_status === "paid" ? w.paid_at : new Date().toISOString()) : null;
    return { plan_level: level, visitor_limit: limit, photo_limit: photoLimit, expires_at: expires, payment_status: payment, payment_note: note, paid_at: paidAt };
  });
}


/** Design, publishing and which sections guests see. */
export async function saveSettings(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return update(form, (w) => {
    const status = Status.safeParse(form.get("status"));
    if (!status.success) return fail("Choose Draft or Published.");
    return {
      status: status.data,
      template_key: templateFor(form.get("template_key"), occasionOf(w.cover_text)),
      rsvp_enabled: checked(form, "rsvp_enabled"),
      seating_enabled: checked(form, "seating_enabled"),
      wishes_enabled: checked(form, "wishes_enabled"),
      wishes_editable: checked(form, "wishes_editable"),
      public_wishes: checked(form, "public_wishes"),
    };
  });
}

/**
 * The invitation's wording. The cover lines are merged into cover_text, which also holds each
 * design's own artwork and wording (art, ribbon, renewal, ...), so those are kept.
 */
export async function saveWording(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return update(form, (w) => ({
    tagline: i18nFromForm(form, "tagline"),
    invitation_text: i18nFromForm(form, "invitation_text"),
    note: i18nFromForm(form, "note"),
    closing_quote: i18nFromForm(form, "closing_quote"),
    cover_text: {
      ...asObject(w.cover_text),
      corner_left: i18nFromForm(form, "cover_corner_left"),
      corner_right: i18nFromForm(form, "cover_corner_right"),
      script: i18nFromForm(form, "cover_script"),
      footer: i18nFromForm(form, "cover_footer"),
    },
  }));
}

/** Story, dress code, FAQ and good-to-know tips. */
export async function saveExtras(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return update(form, () => ({
    story: storyFromForm(form),
    dress_code: dressCodeFromForm(form),
    faq: faqFromForm(form),
    good_to_know: tipsFromForm(form),
  }));
}

/**
 * Changes the invitation's link code (owners only). The old code keeps working: the database keeps
 * it as an alias and guests who open it are sent to the new one.
 */
export async function saveLink(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { role } = await requireAdmin();
  if (role !== "owner") return ownerOnly("change a link");
  const ctx = await weddingFromForm(form);
  if (ctx.error) return ctx.error;
  const next = Slug.safeParse(text(form, "new_slug", 60).toLowerCase());
  if (!next.success) return fail("A link code uses lowercase letters, numbers and dashes only, like aung-and-may.");
  if (RESERVED_SLUGS.has(next.data)) return fail("That word is kept for the site's own pages. Choose another link code.");
  if (next.data === ctx.wedding.slug) return ok("No change");
  const { error } = await ctx.supabase.from("weddings").update({ slug: next.data }).eq("id", ctx.wedding.id);
  if (error) return fail(error.code === "23505" ? "That link code is already used by another invitation." : `Could not change the link: ${error.message}`);
  refreshWedding();
  redirect(`/admin/weddings/${next.data}/details`);
}
