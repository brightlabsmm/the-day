import { addPayment, deletePayment } from "@/lib/admin/actions/payments";
import { requireAdmin } from "@/lib/admin/auth";
import { ActionForm } from "./action-form";
import { Badge, Card, Field, Input, Select } from "./ui";

const METHODS: Record<string, string> = {
  kbzpay: "KBZPay",
  wavepay: "WavePay",
  ayapay: "AYA Pay",
  cbpay: "CB Pay",
  bank: "Bank transfer",
  cash: "Cash",
  stripe: "Card (Stripe)",
  other: "Other",
};
const STATUS: Record<string, { label: string; tone: "yes" | "no" | "neutral" | "gold" }> = {
  succeeded: { label: "Received", tone: "yes" },
  pending: { label: "Pending", tone: "gold" },
  refunded: { label: "Refunded", tone: "neutral" },
  failed: { label: "Failed", tone: "no" },
};
const fileClass =
  "block w-full text-sm text-[#5c524b] file:mr-3 file:rounded-lg file:border file:border-[#ddd1bf] file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-[#2f2925] hover:file:border-[#b8913f]";

const money = (amount: number, currency: string) =>
  `${amount.toLocaleString("en", { maximumFractionDigits: currency === "USD" ? 2 : 0 })} ${currency}`;

/**
 * Every payment for an invitation: amount, method, date, note and screenshot (opened through a
 * signed link that expires after an hour, since the bucket is private). Owners record and remove
 * payments; editors can only see them.
 */
export async function PaymentsCard({ weddingId, slug, timeZone }: { weddingId: string; slug: string; timeZone: string }) {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase.from("payments").select("*").eq("wedding_id", weddingId).order("paid_at", { ascending: false });
  const payments = data ?? [];
  const paths = payments.map((p) => p.proof_path).filter((p): p is string => !!p);
  const { data: signed } = paths.length ? await supabase.storage.from("payment-proofs").createSignedUrls(paths, 3600) : { data: [] };
  const link = new Map((signed ?? []).map((s) => [s.path, s.signedUrl ?? undefined]));
  const received = payments.filter((p) => p.status === "succeeded");
  const totals = Object.entries(
    received.reduce<Record<string, number>>((t, p) => ({ ...t, [p.currency]: (t[p.currency] ?? 0) + Number(p.amount) }), {}),
  );

  return (
    <Card
      title="Payments"
      description={`What the couple has paid${totals.length ? `: ${totals.map(([c, a]) => money(a, c)).join(" + ")} received` : ""}. A deposit and the rest are two payments.`}
    >
      {payments.length > 0 && (
        <ul className="mb-5 divide-y divide-[#efe6d8] text-sm">
          {payments.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
              <span className="font-semibold text-[#2f2925] tabular-nums">{money(Number(p.amount), p.currency)}</span>
              <span className="text-[#5c524b]">{METHODS[p.method] ?? p.method}</span>
              <span className="text-[#8a7f75]">{new Date(p.paid_at).toLocaleDateString("en-GB", { timeZone, dateStyle: "medium" })}</span>
              <Badge tone={STATUS[p.status]?.tone ?? "neutral"}>{STATUS[p.status]?.label ?? p.status}</Badge>
              {p.proof_path && link.get(p.proof_path) && (
                <a href={link.get(p.proof_path)} target="_blank" rel="noopener noreferrer" className="text-[#8a6a2a] underline underline-offset-2">
                  Screenshot
                </a>
              )}
              {p.note && <span className="w-full text-xs text-[#7a6f66]">{p.note}</span>}
              {role === "owner" && (
                <ActionForm action={deletePayment} confirm="Delete this payment and its screenshot?" className="ml-auto">
                  <input type="hidden" name="slug" value={slug} />
                  <input type="hidden" name="id" value={p.id} />
                  <button className="text-xs text-[#a3392f] hover:underline">Delete</button>
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      )}

      {role === "owner" ? (
        <ActionForm action={addPayment} submitLabel="Record payment" resetOnSuccess>
          <input type="hidden" name="slug" value={slug} />
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Amount">
              <Input name="amount" inputMode="decimal" required placeholder="210,000" />
            </Field>
            <Field label="Currency">
              <Select name="currency" defaultValue="MMK">
                <option value="MMK">MMK</option>
                <option value="USD">USD</option>
              </Select>
            </Field>
            <Field label="Paid with">
              <Select name="method" defaultValue="kbzpay">
                {Object.entries(METHODS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select name="status" defaultValue="succeeded">
                {Object.entries(STATUS).map(([value, s]) => (
                  <option key={value} value={value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Date" hint={`In ${timeZone}. Empty is now.`}>
              <Input name="paid_at" type="datetime-local" />
            </Field>
            <Field label="Note (optional)" hint="Reference, who paid, what it was for…" className="sm:col-span-2">
              <Input name="note" maxLength={500} />
            </Field>
            <Field label="Screenshot (optional)" hint="Kept private.">
              <input name="proof" type="file" accept="image/jpeg,image/png,image/webp" className={fileClass} />
            </Field>
          </div>
        </ActionForm>
      ) : (
        <p className="text-sm text-[#8a7f75]">Only an owner can record payments.</p>
      )}
    </Card>
  );
}
