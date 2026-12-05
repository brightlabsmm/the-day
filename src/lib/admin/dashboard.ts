import type { Json } from "@/lib/supabase/database.types";

export type WeddingSummary = {
  id: string;
  slug: string;
  status: string;
  template_key: string;
  partner_one_name: Json;
  partner_two_name: Json;
  cover_text: Json;
  plan_level: number;
  payment_status: string;
  expires_at: string | null;
};

export type WeddingStatsRow = {
  wedding_id: string | null;
  visitor_limit: number | null;
  visitors: number | null;
  guests: number | null;
  guests_opened: number | null;
  rsvp_yes: number | null;
  rsvp_no: number | null;
  people_coming: number | null;
  wishes: number | null;
  last_activity: string | null;
  photo_limit: number | null;
  photos: number | null;
};

export type PlanLimitRow = {
  level: number;
  name: string | null;
  visitor_limit: number | null;
  photo_limit: number | null;
};

export type PaymentRow = {
  id: string;
  wedding_id: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  paid_at: string;
  note: string | null;
};

export const PAYMENT_METHODS: Record<string, string> = {
  kbzpay: "KBZPay",
  wavepay: "WavePay",
  ayapay: "AYA Pay",
  cbpay: "CB Pay",
  bank: "Bank transfer",
  cash: "Cash",
  stripe: "Card (Stripe)",
  other: "Other",
};

export const PAYMENT_RECORD_STATUS: Record<string, { label: string; tone: "yes" | "no" | "neutral" | "gold" }> = {
  succeeded: { label: "Received", tone: "yes" },
  pending: { label: "Pending", tone: "gold" },
  refunded: { label: "Refunded", tone: "neutral" },
  failed: { label: "Failed", tone: "no" },
};

export const WEDDING_PAYMENT_LABEL: Record<string, string> = {
  unpaid: "Not paid",
  deposit: "Deposit",
  paid: "Paid",
  refunded: "Refunded",
};

export const WEDDING_PAYMENT_TONE: Record<string, "yes" | "no" | "neutral" | "gold"> = {
  unpaid: "no",
  deposit: "gold",
  paid: "yes",
  refunded: "neutral",
};

export function formatMoney(amount: number, currency: string) {
  return `${amount.toLocaleString("en", { maximumFractionDigits: currency === "USD" ? 2 : 0 })} ${currency}`;
}

export function isCustomerWedding(w: { slug: string }) {
  return !w.slug.startsWith("showcase-");
}

export function summarizeOverview(weddings: WeddingSummary[], statsMap: Map<string | null, WeddingStatsRow>) {
  const customer = weddings.filter(isCustomerWedding);
  let published = 0;
  let draft = 0;
  let pendingPayments = 0;
  let totalVisitors = 0;
  let totalGuests = 0;
  let totalGuestsOpened = 0;
  let totalRsvpYes = 0;
  let totalRsvpNo = 0;
  let totalPeopleComing = 0;
  let totalWishes = 0;
  let totalPhotos = 0;

  for (const w of customer) {
    if (w.status === "published") published++;
    else draft++;
    if (w.payment_status === "unpaid" || w.payment_status === "deposit") pendingPayments++;

    const st = statsMap.get(w.id);
    if (!st) continue;
    totalVisitors += st.visitors ?? 0;
    totalGuests += st.guests ?? 0;
    totalGuestsOpened += st.guests_opened ?? 0;
    totalRsvpYes += st.rsvp_yes ?? 0;
    totalRsvpNo += st.rsvp_no ?? 0;
    totalPeopleComing += st.people_coming ?? 0;
    totalWishes += st.wishes ?? 0;
    totalPhotos += st.photos ?? 0;
  }

  return {
    total: customer.length,
    published,
    draft,
    pendingPayments,
    totalVisitors,
    totalGuests,
    totalGuestsOpened,
    totalRsvpYes,
    totalRsvpNo,
    totalPeopleComing,
    totalWishes,
    totalPhotos,
  };
}

export function summarizeRevenue(payments: PaymentRow[], now = new Date()) {
  const totalsByCurrency: Record<string, number> = { MMK: 0, USD: 0 };
  const monthByCurrency: Record<string, number> = { MMK: 0, USD: 0 };
  const methodMap = new Map<string, { method: string; count: number; mmk: number; usd: number }>();
  let pendingCount = 0;
  let refundedCount = 0;

  const currentMonth = now.getUTCMonth();
  const currentYear = now.getUTCFullYear();

  for (const p of payments) {
    if (p.status === "pending") pendingCount++;
    if (p.status === "refunded") refundedCount++;
    if (p.status !== "succeeded") continue;

    const amount = Number(p.amount) || 0;
    totalsByCurrency[p.currency] = (totalsByCurrency[p.currency] ?? 0) + amount;

    const d = new Date(p.paid_at);
    if (d.getUTCFullYear() === currentYear && d.getUTCMonth() === currentMonth) {
      monthByCurrency[p.currency] = (monthByCurrency[p.currency] ?? 0) + amount;
    }

    const entry = methodMap.get(p.method) ?? { method: p.method, count: 0, mmk: 0, usd: 0 };
    entry.count++;
    if (p.currency === "USD") entry.usd += amount;
    else entry.mmk += amount;
    methodMap.set(p.method, entry);
  }

  const byMethod = [...methodMap.values()].sort((a, b) => b.count - a.count || b.mmk - a.mmk);
  return { totalsByCurrency, monthByCurrency, byMethod, pendingCount, refundedCount };
}

export function summarizePackages(weddings: WeddingSummary[], plans: PlanLimitRow[]) {
  const customer = weddings.filter(isCustomerWedding);
  const total = customer.length;
  const counts = new Map<number, number>();
  for (const w of customer) {
    counts.set(w.plan_level, (counts.get(w.plan_level) ?? 0) + 1);
  }
  const byLevel = new Map(plans.map((p) => [p.level, p]));
  const defaultNames: Record<number, string> = { 1: "Essential", 2: "Signature", 3: "Premium" };

  return [1, 2, 3].map((level) => {
    const count = counts.get(level) ?? 0;
    const plan = byLevel.get(level);
    return {
      level,
      name: plan?.name ?? defaultNames[level] ?? `Level ${level}`,
      count,
      pct: total > 0 ? Math.round((count / total) * 100) : 0,
      visitorLimit: plan?.visitor_limit ?? null,
      photoLimit: plan?.photo_limit ?? 8,
    };
  });
}

export type CapacityAlert = {
  wedding: WeddingSummary;
  measure: "visitors" | "rsvps" | "photos";
  used: number;
  limit: number;
  ratio: number;
};

export function findCapacityAlerts(weddings: WeddingSummary[], statsMap: Map<string | null, WeddingStatsRow>): CapacityAlert[] {
  const alerts: CapacityAlert[] = [];
  for (const w of weddings.filter(isCustomerWedding)) {
    const st = statsMap.get(w.id);
    if (!st) continue;

    if (st.visitor_limit && st.visitor_limit > 0) {
      const visitors = st.visitors ?? 0;
      const ratio = visitors / st.visitor_limit;
      if (ratio >= 0.75) alerts.push({ wedding: w, measure: "visitors", used: visitors, limit: st.visitor_limit, ratio });

      const rsvps = (st.rsvp_yes ?? 0) + (st.rsvp_no ?? 0);
      const rsvpRatio = rsvps / st.visitor_limit;
      if (rsvpRatio >= 0.75) alerts.push({ wedding: w, measure: "rsvps", used: rsvps, limit: st.visitor_limit, ratio: rsvpRatio });
    }

    if (st.photo_limit && st.photo_limit > 0) {
      const photos = st.photos ?? 0;
      const ratio = photos / st.photo_limit;
      if (ratio >= 0.75) alerts.push({ wedding: w, measure: "photos", used: photos, limit: st.photo_limit, ratio });
    }
  }
  return alerts.sort((a, b) => b.ratio - a.ratio);
}

export function findExpiryAlerts(weddings: WeddingSummary[], now = new Date()) {
  const nowMs = now.getTime();
  const weekMs = nowMs + 7 * 24 * 60 * 60 * 1000;
  const closed: WeddingSummary[] = [];
  const closingSoon: WeddingSummary[] = [];

  for (const w of weddings.filter(isCustomerWedding)) {
    if (!w.expires_at) continue;
    const expMs = new Date(w.expires_at).getTime();
    if (expMs <= nowMs) closed.push(w);
    else if (expMs <= weekMs) closingSoon.push(w);
  }
  return { closed, closingSoon };
}
