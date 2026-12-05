import { Flourish } from "@/components/ornaments";

/**
 * Shown instead of the invitation after its closing date, until an admin reopens it. Same card as
 * the not-found page, in both languages, since we may not know the guest's language.
 */
export function InvitationClosed() {
  return (
    <main className="grid min-h-svh place-items-center bg-paper-deep px-4">
      <section className="paper frame-double w-full max-w-sm px-8 py-12 text-center text-navy">
        <p lang="my" className="text-lg">ဤဖိတ်စာ၏ သက်တမ်း ကုန်ဆုံးသွားပါပြီ</p>
        <p className="font-display mt-1 text-xl italic text-ink">This invitation is no longer available.</p>
        <Flourish className="mx-auto mt-6 text-gold" />
        <p className="font-label mt-6 text-sm leading-relaxed text-ink-soft">
          Thank you for visiting. Please contact the couple if you need the details.
        </p>
      </section>
    </main>
  );
}
