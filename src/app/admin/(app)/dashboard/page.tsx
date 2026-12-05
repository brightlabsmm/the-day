import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import {
  findCapacityAlerts,
  findExpiryAlerts,
  formatMoney,
  isCustomerWedding,
  PAYMENT_METHODS,
  PAYMENT_RECORD_STATUS,
  summarizeOverview,
  summarizePackages,
  summarizeRevenue,
  WEDDING_PAYMENT_LABEL,
  WEDDING_PAYMENT_TONE,
} from "@/lib/admin/dashboard";
import { invitationTitle } from "@/lib/occasion";
import { Badge, Card, Empty, Loading, PageTitle, Stats, StatusBadge } from "@/components/admin/ui";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageTitle
        title="Dashboard"
        description="Revenue, package capacity, and guest engagement across all invitations."
      />
      <Suspense fallback={<Loading />}>
        <DashboardBody />
      </Suspense>
    </div>
  );
}

async function DashboardBody() {
  const { supabase } = await requireAdmin();
  const [
    { data: weddingRows },
    { data: statRows },
    { data: planRows },
    { data: paymentRows },
    { data: giftRows },
    { count: signupCount },
  ] = await Promise.all([
    supabase
      .from("weddings")
      .select("id, slug, status, template_key, partner_one_name, partner_two_name, cover_text, plan_level, payment_status, expires_at")
      .order("created_at", { ascending: false }),
    supabase.from("admin_wedding_stats").select("*"),
    supabase.from("plan_limits").select("level, name, visitor_limit, photo_limit").order("level"),
    supabase.from("payments").select("id, wedding_id, amount, currency, method, status, paid_at, note").order("paid_at", { ascending: false }),
    supabase.from("gift_campaigns").select("id, status"),
    supabase.from("gift_signups").select("id", { count: "exact", head: true }),
  ]);

  const weddings = weddingRows ?? [];
  const customerWeddings = weddings.filter(isCustomerWedding);
  const byId = new Map(weddings.map((w) => [w.id, w]));
  const statsMap = new Map((statRows ?? []).map((s) => [s.wedding_id, s]));

  const overview = summarizeOverview(weddings, statsMap);
  const revenue = summarizeRevenue(paymentRows ?? []);
  const packages = summarizePackages(weddings, planRows ?? []);
  const capacityAlerts = findCapacityAlerts(weddings, statsMap);
  const expiryAlerts = findExpiryAlerts(weddings);

  const paymentStatusCounts = (["paid", "deposit", "unpaid", "refunded"] as const).map((status) => ({
    status,
    label: WEDDING_PAYMENT_LABEL[status],
    tone: WEDDING_PAYMENT_TONE[status],
    count: customerWeddings.filter((w) => w.payment_status === status).length,
  }));

  const recentPayments = (paymentRows ?? []).slice(0, 10);
  const recentlyActive = customerWeddings
    .map((w) => ({ wedding: w, stats: statsMap.get(w.id) }))
    .filter((row) => row.stats?.last_activity)
    .sort((a, b) => new Date(b.stats!.last_activity!).getTime() - new Date(a.stats!.last_activity!).getTime())
    .slice(0, 10);

  const giftTotal = (giftRows ?? []).length;
  const giftPublished = (giftRows ?? []).filter((g) => g.status === "published").length;

  return (
    <div className="space-y-6">
      <Stats
        items={[
          { label: "Total collected (MMK)", value: formatMoney(revenue.totalsByCurrency.MMK ?? 0, "MMK") },
          { label: "Total collected (USD)", value: formatMoney(revenue.totalsByCurrency.USD ?? 0, "USD") },
          { label: "Live invitations", value: `${overview.published} / ${overview.total}` },
          { label: "Guests coming", value: overview.totalPeopleComing.toLocaleString("en") },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Revenue & payment status"
          description={`This month: ${formatMoney(revenue.monthByCurrency.MMK ?? 0, "MMK")} · ${formatMoney(revenue.monthByCurrency.USD ?? 0, "USD")}`}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {paymentStatusCounts.map((item) => (
              <div key={item.status} className="flex items-center justify-between rounded-xl border border-[#efe6d8] bg-[#faf6f0] px-3.5 py-2.5">
                <Badge tone={item.tone}>{item.label}</Badge>
                <span className="text-lg font-semibold tabular-nums text-[#2f2925]">{item.count}</span>
              </div>
            ))}
          </div>
          {(revenue.pendingCount > 0 || revenue.refundedCount > 0) && (
            <p className="mt-3 text-xs text-[#8a7f75]">
              Payment ledger entries: {revenue.pendingCount} pending · {revenue.refundedCount} refunded
            </p>
          )}
          <div className="mt-5 border-t border-[#efe6d8] pt-4">
            <p className="mb-2.5 text-xs font-semibold tracking-wide text-[#8a7f75] uppercase">By payment method</p>
            {revenue.byMethod.length === 0 ? (
              <Empty>No received payments yet.</Empty>
            ) : (
              <ul className="divide-y divide-[#efe6d8] text-sm">
                {revenue.byMethod.map((m) => (
                  <li key={m.method} className="flex items-center justify-between gap-3 py-2">
                    <span className="font-medium text-[#2f2925]">
                      {PAYMENT_METHODS[m.method] ?? m.method}{" "}
                      <span className="font-normal text-[#8a7f75]">({m.count})</span>
                    </span>
                    <span className="tabular-nums text-[#5c524b]">
                      {[m.mmk > 0 ? formatMoney(m.mmk, "MMK") : null, m.usd > 0 ? formatMoney(m.usd, "USD") : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card
          title="Package distribution"
          description="How customer invitations are spread across levels."
          action={
            <Link href="/admin/packages" className="text-sm font-medium text-[#8a6a2a] hover:underline">
              Manage packages
            </Link>
          }
        >
          <div className="space-y-4">
            {packages.map((p) => (
              <div key={p.level} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-[#2f2925]">
                    Level {p.level} — {p.name}
                  </span>
                  <span className="tabular-nums text-[#5c524b]">
                    {p.count} ({p.pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f3ebdf]">
                  <div className="h-full rounded-full bg-[#b8913f]" style={{ width: `${p.pct}%` }} />
                </div>
                <p className="text-xs text-[#8a7f75]">
                  Default: {p.visitorLimit ? `${p.visitorLimit.toLocaleString("en")} visitors` : "Unlimited visitors"} ·{" "}
                  {p.photoLimit ? `${p.photoLimit} photos` : "Unlimited photos"}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Capacity & limits watchlist" description="Invitations at 75% or more of their visitor, RSVP, or photo limit.">
          {capacityAlerts.length === 0 ? (
            <Empty>All invitations are comfortably within their limits.</Empty>
          ) : (
            <ul className="divide-y divide-[#efe6d8] text-sm">
              {capacityAlerts.map((a) => {
                const pct = Math.round(a.ratio * 100);
                const over = a.ratio >= 1;
                const href = a.measure === "photos" ? `/admin/weddings/${a.wedding.slug}/media` : `/admin/weddings/${a.wedding.slug}/details`;
                return (
                  <li key={`${a.wedding.id}-${a.measure}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <Link href={href} className="font-medium text-[#2f2925] hover:underline">
                        {invitationTitle(a.wedding, "en") || a.wedding.slug}
                      </Link>
                      <p className="text-xs text-[#8a7f75]">
                        {a.used.toLocaleString("en")} / {a.limit.toLocaleString("en")} {a.measure}
                      </p>
                    </div>
                    <Badge tone={over ? "no" : "gold"}>{pct}%</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Closing soon & closed" description="Invitations with a closing date within 7 days or already closed.">
          {expiryAlerts.closed.length === 0 && expiryAlerts.closingSoon.length === 0 ? (
            <Empty>No invitations are closed or closing in the next 7 days.</Empty>
          ) : (
            <ul className="divide-y divide-[#efe6d8] text-sm">
              {expiryAlerts.closed.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-2 py-2.5">
                  <Link href={`/admin/weddings/${w.slug}/details`} className="font-medium text-[#2f2925] hover:underline">
                    {invitationTitle(w, "en") || w.slug}
                  </Link>
                  <Badge tone="no">
                    Closed {w.expires_at ? new Date(w.expires_at).toLocaleDateString("en-GB", { dateStyle: "medium" }) : ""}
                  </Badge>
                </li>
              ))}
              {expiryAlerts.closingSoon.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-2 py-2.5">
                  <Link href={`/admin/weddings/${w.slug}/details`} className="font-medium text-[#2f2925] hover:underline">
                    {invitationTitle(w, "en") || w.slug}
                  </Link>
                  <Badge tone="gold">
                    Closes {w.expires_at ? new Date(w.expires_at).toLocaleDateString("en-GB", { dateStyle: "medium" }) : ""}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Engagement totals" description="Across all customer wedding and birthday invitations, plus gift campaigns.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Visitors", value: overview.totalVisitors.toLocaleString("en") },
            { label: "Personal links opened", value: `${overview.totalGuestsOpened} / ${overview.totalGuests}` },
            { label: "RSVPs (yes / no)", value: `${overview.totalRsvpYes} / ${overview.totalRsvpNo}` },
            { label: "Wishes", value: overview.totalWishes.toLocaleString("en") },
            { label: "Photos uploaded", value: overview.totalPhotos.toLocaleString("en") },
            { label: "Gift campaigns / signups", value: `${giftPublished}/${giftTotal} · ${signupCount ?? 0}` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[#efe6d8] bg-[#faf6f0] px-3.5 py-3">
              <p className="text-xs text-[#8a7f75]">{stat.label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#2f2925]">{stat.value}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Recent payments" description="Latest recorded transactions across all invitations.">
          {recentPayments.length === 0 ? (
            <Empty>No payments recorded yet.</Empty>
          ) : (
            <ul className="divide-y divide-[#efe6d8] text-sm">
              {recentPayments.map((p) => {
                const w = byId.get(p.wedding_id);
                const st = PAYMENT_RECORD_STATUS[p.status] ?? { label: p.status, tone: "neutral" as const };
                return (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      {w ? (
                        <Link href={`/admin/weddings/${w.slug}/details`} className="font-medium text-[#2f2925] hover:underline">
                          {invitationTitle(w, "en") || w.slug}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#2f2925]">Unknown invitation</span>
                      )}
                      <p className="text-xs text-[#8a7f75]">
                        {PAYMENT_METHODS[p.method] ?? p.method} ·{" "}
                        {new Date(p.paid_at).toLocaleDateString("en-GB", { timeZone: "Asia/Yangon", dateStyle: "medium" })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={st.tone}>{st.label}</Badge>
                      <span className="font-semibold tabular-nums text-[#2f2925]">{formatMoney(Number(p.amount), p.currency)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Recently active invitations" description="Latest guest visits, RSVPs, or wishes.">
          {recentlyActive.length === 0 ? (
            <Empty>No guest activity recorded yet.</Empty>
          ) : (
            <ul className="divide-y divide-[#efe6d8] text-sm">
              {recentlyActive.map(({ wedding: w, stats: st }) => (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/weddings/${w.slug}`} className="font-medium text-[#2f2925] hover:underline">
                      {invitationTitle(w, "en") || w.slug}
                    </Link>
                    <p className="text-xs text-[#8a7f75]">
                      {st?.visitors ?? 0} visitors · {(st?.rsvp_yes ?? 0) + (st?.rsvp_no ?? 0)} RSVPs · {st?.wishes ?? 0} wishes
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={w.status} />
                    <span className="text-xs tabular-nums text-[#8a7f75]">
                      {new Date(st!.last_activity!).toLocaleDateString("en-GB", { timeZone: "Asia/Yangon", dateStyle: "medium" })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
