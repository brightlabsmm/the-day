import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { BarChart3, Bell, ChevronRight, Gift, Heart, Plus } from "lucide-react";
import { invitationTitle, occasionOf } from "@/lib/occasion";
import { requireAdmin } from "@/lib/admin/auth";
import { summarizeOverview, WEDDING_PAYMENT_LABEL, WEDDING_PAYMENT_TONE } from "@/lib/admin/dashboard";
import { pick } from "@/lib/admin/schemas";
import { createBirthday, createWedding } from "@/lib/admin/actions/weddings";
import { createGiftCampaign } from "@/lib/admin/actions/gifts";
import { markNotificationsRead } from "@/lib/admin/actions/payments";
import { TEMPLATES, templatesFor } from "@/lib/templates";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Empty, Field, Input, Loading, PageTitle, Select, Stats, StatusBadge } from "@/components/admin/ui";

export default function Dashboard() {
  return (
    <div className="space-y-10">
      <PageTitle
        title="Invitations"
        description="Every wedding and gift invitation. Open one to edit it."
        action={
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#ddd1bf] bg-white px-3 py-1.5 text-sm font-medium text-[#2f2925] transition hover:border-[#b8913f] hover:bg-[#fbf6ee]"
          >
            <BarChart3 className="size-4 text-[#8a6a2a]" aria-hidden />
            Analytics &amp; Revenue
          </Link>
        }
      />
      <Suspense fallback={<Loading />}>
        <Notifications />
        <Weddings />
        <GiftCampaigns />
      </Suspense>
    </div>
  );
}

async function Weddings() {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: statRows }] = await Promise.all([
    supabase
      .from("weddings")
      .select("id, slug, status, template_key, partner_one_name, partner_two_name, cover_text, plan_level, payment_status, expires_at")
      .order("created_at", { ascending: false }),
    supabase.from("admin_wedding_stats").select("*"),
  ]);
  const all = data ?? [];
  const stats = new Map((statRows ?? []).map((s) => [s.wedding_id, s]));
  const overview = summarizeOverview(all, stats);
  const designs = Object.fromEntries(TEMPLATES.map((t) => [t.key, t.name]));
  // Couples first; the showcase demos are kept apart below.
  const weddings = all.filter((w) => !w.slug.startsWith("showcase-"));
  const demos = all.filter((w) => w.slug.startsWith("showcase-"));
  const tile = (w: (typeof all)[number], forSale: boolean) => {
    const st = stats.get(w.id);
    const expired = w.expires_at !== null && new Date(w.expires_at) <= new Date();
    return (
      <li key={w.slug}>
        <Tile
          href={`/admin/weddings/${w.slug}`}
          status={w.status}
          tag={occasionOf(w.cover_text) === "birthday" ? "Birthday" : undefined}
          meta={`/w/${w.slug} · ${designs[w.template_key] ?? w.template_key}`}
          extra={
            forSale && (
              <>
                <Badge tone="gold">Level {w.plan_level}</Badge>
                <Badge tone={WEDDING_PAYMENT_TONE[w.payment_status] ?? "neutral"}>{WEDDING_PAYMENT_LABEL[w.payment_status] ?? w.payment_status}</Badge>
                {st && <Badge>{st.visitors ?? 0}{st.visitor_limit ? ` / ${st.visitor_limit.toLocaleString("en")}` : ""} visitors</Badge>}
                {st?.visitor_limit ? <LimitBadge used={Math.max(st.visitors ?? 0, (st.rsvp_yes ?? 0) + (st.rsvp_no ?? 0)) / st.visitor_limit} /> : null}
                {expired && <Badge tone="no">Closed</Badge>}
              </>
            )
          }
        >
          {invitationTitle(w, "en") || "Untitled"}
        </Tile>
      </li>
    );
  };

  return (
    <>
      <Stats
        items={[
          { label: "Live invitations", value: `${overview.published} / ${overview.total}` },
          { label: "Total visitors", value: overview.totalVisitors.toLocaleString("en") },
          { label: "Guests coming", value: overview.totalPeopleComing.toLocaleString("en") },
          { label: "Pending payments", value: overview.pendingPayments },
        ]}
      />
      <Section icon={<Heart className="size-4" aria-hidden />} title="Weddings & birthdays" count={weddings.length}>
      {weddings.length === 0 ? (
        <Empty>No weddings yet.</Empty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{weddings.map((w) => tile(w, true))}</ul>
      )}
      {demos.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm text-[#8a7f75] hover:text-[#2f2925]">Showcase demos ({demos.length})</summary>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{demos.map((w) => tile(w, false))}</ul>
        </details>
      )}
      <NewItem label="New wedding">
        <ActionForm action={createWedding} submitLabel="Create wedding">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Partner one (English)">
              <Input name="partner_one" required maxLength={80} />
            </Field>
            <Field label="Partner two (English)">
              <Input name="partner_two" required maxLength={80} />
            </Field>
            <Field label="Design">
              <Select name="template_key" defaultValue="classic">
                {templatesFor("wedding").map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Link code (optional)" hint="Empty gives a random code.">
              <Input name="slug" maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="aung-and-may" />
            </Field>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-[#5c524b]">
            <input type="checkbox" name="from_showcase" defaultChecked className="size-4 accent-[#2f2925]" />
            Start with the design’s sample wording and schedule (from its showcase demo; no photos)
          </label>
          <p className="mt-3 text-xs text-[#8a7f75]">It starts as a draft; fill in the rest on the next page.</p>
        </ActionForm>
      </NewItem>
      <NewItem label="New birthday">
        <ActionForm action={createBirthday} submitLabel="Create birthday">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Name (English)">
              <Input name="name" required maxLength={80} placeholder="Sacha" />
            </Field>
            <Field label="Which birthday" hint="e.g. 1st, 30th; optional.">
              <Input name="age" maxLength={30} placeholder="1st" />
            </Field>
            <Field label="Design">
              <Select name="template_key" defaultValue="bloom">
                {templatesFor("birthday").map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Link code (optional)" hint="Empty gives a random code.">
              <Input name="slug" maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="sacha-turns-one" />
            </Field>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-[#5c524b]">
            <input type="checkbox" name="from_showcase" defaultChecked className="size-4 accent-[#2f2925]" />
            Start with the design’s sample wording and schedule (from its showcase demo; no photos)
          </label>
          <p className="mt-3 text-xs text-[#8a7f75]">It starts as a draft; add the Burmese name, the party and photos on the next pages.</p>
        </ActionForm>
      </NewItem>
    </Section>
    </>
  );
}

async function GiftCampaigns() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("gift_campaigns").select("slug, status, title").order("created_at", { ascending: false });
  const campaigns = data ?? [];

  return (
    <Section icon={<Gift className="size-4" aria-hidden />} title="Gift invitations" count={campaigns.length}>
      {campaigns.length === 0 ? (
        <Empty>No gift invitations yet.</Empty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <li key={c.slug}>
              <Tile href={`/admin/gifts/${c.slug}`} status={c.status} meta={`/g/${c.slug}`}>
                {pick(c.title, "Untitled")}
              </Tile>
            </li>
          ))}
        </ul>
      )}
      <NewItem label="New gift invitation">
        <ActionForm action={createGiftCampaign} submitLabel="Create gift invitation">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title (English)">
              <Input name="title" required maxLength={120} />
            </Field>
            <Field label="Link code (optional)" hint="Empty gives a random code.">
              <Input name="slug" maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
            </Field>
          </div>
        </ActionForm>
      </NewItem>
    </Section>
  );
}

/** How much of the package an invitation has used: shown from 75 %. */
function LimitBadge({ used }: { used: number }) {
  if (used >= 1) return <Badge tone="no">Over limit</Badge>;
  if (used >= 0.75) return <Badge tone="gold">{Math.floor(used * 100)}% of limit</Badge>;
  return null;
}

/** Unread alerts: an invitation reached 75 % or 100 % of its package's visitors or RSVPs. */
async function Notifications() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("admin_notifications")
    .select("id, kind, count, limit_at, created_at, wedding_id")
    .is("read_at", null)
    .order("created_at", { ascending: false })
    .limit(20);
  const items = data ?? [];
  if (!items.length) return null;
  const { data: names } = await supabase
    .from("weddings")
    .select("id, slug, partner_one_name, partner_two_name, cover_text")
    .in("id", [...new Set(items.map((n) => n.wedding_id))]);
  const byId = new Map((names ?? []).map((w) => [w.id, w]));
  return (
    <section className="space-y-3 rounded-2xl border border-[#e9cf9a] bg-[#fdf6e7] p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Bell className="size-4 text-[#8a6a2a]" aria-hidden />
          Needs attention <span className="text-sm font-normal text-[#8a7f75]">{items.length}</span>
        </h2>
        <ActionForm action={markNotificationsRead}>
          <button className="text-sm text-[#8a6a2a] hover:underline">Mark all read</button>
        </ActionForm>
      </div>
      <ul className="divide-y divide-[#efdcb2] text-sm">
        {items.map((n) => {
          const w = byId.get(n.wedding_id);
          const measure = n.kind.startsWith("rsvps") ? "RSVPs" : "visitors";
          const full = n.kind.endsWith("_100");
          return (
            <li key={n.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <Badge tone={full ? "no" : "gold"}>{full ? "Limit reached" : "75% of limit"}</Badge>
              {w && (
                <Link href={`/admin/weddings/${w.slug}/details`} className="font-medium text-[#2f2925] underline-offset-2 hover:underline">
                  {invitationTitle(w, "en") || w.slug}
                </Link>
              )}
              <span className="text-[#5c524b]">
                {n.count.toLocaleString("en")} of {n.limit_at.toLocaleString("en")} {measure}. Guests can still open it; consider a higher level.
              </span>
              <ActionForm action={markNotificationsRead} className="ml-auto">
                <input type="hidden" name="id" value={n.id} />
                <button className="text-xs text-[#8a7f75] hover:underline">Dismiss</button>
              </ActionForm>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Section({ icon, title, count, children }: { icon: ReactNode; title: string; count: number; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <span className="grid size-7 place-items-center rounded-full bg-[#f3ebdf] text-[#8a6a2a]">{icon}</span>
        {title}
        <span className="text-sm font-normal text-[#8a7f75]">{count}</span>
      </h2>
      {children}
    </section>
  );
}



function Tile({ href, status, meta, tag, extra, children }: { href: string; status: string; meta: string; tag?: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-[#e7dccb] bg-white p-4 shadow-[0_1px_2px_rgba(60,40,20,0.05)] transition hover:border-[#c9a96a] hover:shadow-md"
    >
      <div className="min-w-0">
        <p className="font-display truncate text-xl leading-snug font-semibold">{children}</p>
        <p className="mt-1 truncate text-xs text-[#8a7f75]">{meta}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <StatusBadge status={status} />
          {tag && <Badge tone="gold">{tag}</Badge>}
          {extra}
        </div>
      </div>
      <ChevronRight className="mt-1 size-4 shrink-0 text-[#b8a894] transition group-hover:translate-x-0.5 group-hover:text-[#8a6a2a]" aria-hidden />
    </Link>
  );
}

function NewItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-dashed border-[#d6c7b1] bg-white/60 open:border-solid open:bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-[#5c524b] hover:text-[#2f2925]">
        <Plus className="size-4 transition group-open:rotate-45" aria-hidden />
        {label}
      </summary>
      <div className="border-t border-[#efe6d8] px-4 py-4">{children}</div>
    </details>
  );
}
