import { Flourish } from "@/components/ornaments";

/**
 * Shown instead of the invitation when it has expired or reached its package's visitor limit.
 * Same card as the not-found page, in both languages, since we may not know the guest's language.
 */
export function InvitationClosed({ reason }: { reason: "expired" | "full" }) {
  const copy =
    reason === "expired"
      ? {
          my: "ဤဖိတ်စာ၏ သက်တမ်း ကုန်ဆုံးသွားပါပြီ",
          en: "This invitation is no longer available.",
          help: "Thank you for visiting. Please contact the couple if you need the details.",
        }
      : {
          my: "ဤဖိတ်စာကို ကြည့်ရှုသူ အရေအတွက် ပြည့်သွားပါပြီ",
          en: "This invitation has reached its number of visitors.",
          help: "If you were invited, please ask the couple for your personal link.",
        };
  return (
    <main className="grid min-h-svh place-items-center bg-paper-deep px-4">
      <section className="paper frame-double w-full max-w-sm px-8 py-12 text-center text-navy">
        <p lang="my" className="text-lg">{copy.my}</p>
        <p className="font-display mt-1 text-xl italic text-ink">{copy.en}</p>
        <Flourish className="mx-auto mt-6 text-gold" />
        <p className="font-label mt-6 text-sm leading-relaxed text-ink-soft">{copy.help}</p>
      </section>
    </main>
  );
}
