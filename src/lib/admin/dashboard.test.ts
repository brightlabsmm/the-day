import { describe, expect, it } from "vitest";
import {
  findCapacityAlerts,
  findExpiryAlerts,
  summarizeOverview,
  summarizePackages,
  summarizeRevenue,
  type PaymentRow,
  type PlanLimitRow,
  type WeddingStatsRow,
  type WeddingSummary,
} from "./dashboard";

const w = (overrides: Partial<WeddingSummary> = {}): WeddingSummary => ({
  id: "w-1",
  slug: "aung-and-may",
  status: "published",
  template_key: "classic",
  partner_one_name: { en: "Aung" },
  partner_two_name: { en: "May" },
  cover_text: {},
  plan_level: 1,
  payment_status: "paid",
  expires_at: null,
  ...overrides,
});

const st = (overrides: Partial<WeddingStatsRow> = {}): WeddingStatsRow => ({
  wedding_id: "w-1",
  visitor_limit: 1000,
  visitors: 100,
  guests: 10,
  guests_opened: 5,
  rsvp_yes: 4,
  rsvp_no: 1,
  people_coming: 9,
  wishes: 3,
  last_activity: "2026-12-05T10:00:00Z",
  photo_limit: 8,
  photos: 4,
  ...overrides,
});

describe("dashboard aggregations", () => {
  it("excludes showcase weddings from overview totals", () => {
    const weddings = [
      w({ id: "1", slug: "aung-and-may", status: "published", payment_status: "deposit" }),
      w({ id: "2", slug: "su-turns-one", status: "draft", payment_status: "unpaid" }),
      w({ id: "3", slug: "showcase-classic", status: "published", payment_status: "unpaid" }),
    ];
    const stats = new Map<string | null, WeddingStatsRow>([
      ["1", st({ wedding_id: "1", visitors: 250, people_coming: 12 })],
      ["2", st({ wedding_id: "2", visitors: 10, people_coming: 0 })],
      ["3", st({ wedding_id: "3", visitors: 9999, people_coming: 500 })],
    ]);

    const res = summarizeOverview(weddings, stats);
    expect(res.total).toBe(2);
    expect(res.published).toBe(1);
    expect(res.draft).toBe(1);
    expect(res.pendingPayments).toBe(2);
    expect(res.totalVisitors).toBe(260);
    expect(res.totalPeopleComing).toBe(12);
  });

  it("summarizes revenue by currency, month, and method", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    const payments: PaymentRow[] = [
      { id: "p1", wedding_id: "1", amount: 210000, currency: "MMK", method: "kbzpay", status: "succeeded", paid_at: "2026-12-02T00:00:00Z", note: null },
      { id: "p2", wedding_id: "2", amount: 150, currency: "USD", method: "stripe", status: "succeeded", paid_at: "2026-11-15T00:00:00Z", note: null },
      { id: "p3", wedding_id: "3", amount: 100000, currency: "MMK", method: "wavepay", status: "pending", paid_at: "2026-12-04T00:00:00Z", note: null },
      { id: "p4", wedding_id: "4", amount: 50000, currency: "MMK", method: "kbzpay", status: "refunded", paid_at: "2026-12-01T00:00:00Z", note: null },
    ];

    const res = summarizeRevenue(payments, now);
    expect(res.totalsByCurrency.MMK).toBe(210000);
    expect(res.totalsByCurrency.USD).toBe(150);
    expect(res.monthByCurrency.MMK).toBe(210000);
    expect(res.monthByCurrency.USD).toBe(0);
    expect(res.pendingCount).toBe(1);
    expect(res.refundedCount).toBe(1);
    expect(res.byMethod).toHaveLength(2);
  });

  it("calculates package distribution and capacity/expiry alerts", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    const plans: PlanLimitRow[] = [
      { level: 1, name: "Essential", visitor_limit: 1000, photo_limit: 8 },
      { level: 2, name: "Signature", visitor_limit: 3000, photo_limit: 12 },
      { level: 3, name: "Premium", visitor_limit: null, photo_limit: null },
    ];
    const weddings = [
      w({ id: "1", plan_level: 1, expires_at: "2026-12-01T00:00:00Z" }),
      w({ id: "2", slug: "min-and-thida", plan_level: 2, expires_at: "2026-12-08T00:00:00Z" }),
    ];
    const stats = new Map<string | null, WeddingStatsRow>([
      ["1", st({ wedding_id: "1", visitors: 800, visitor_limit: 1000, photos: 8, photo_limit: 8 })],
      ["2", st({ wedding_id: "2", visitors: 100, visitor_limit: 3000, photos: 2, photo_limit: 12 })],
    ]);

    const pkg = summarizePackages(weddings, plans);
    expect(pkg[0].count).toBe(1);
    expect(pkg[0].pct).toBe(50);
    expect(pkg[2].count).toBe(0);

    const cap = findCapacityAlerts(weddings, stats);
    expect(cap.map((c) => c.measure)).toEqual(["photos", "visitors"]);

    const exp = findExpiryAlerts(weddings, now);
    expect(exp.closed.map((x) => x.id)).toEqual(["1"]);
    expect(exp.closingSoon.map((x) => x.id)).toEqual(["2"]);
  });
});
