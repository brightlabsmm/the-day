import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { MESSENGER_URL } from "@/components/site-chrome";
import { LEVELS, discountOf, fmt, type Currency, type Level } from "@/lib/pricing";

/** The three level cards with their prices in one currency, shared by the pricing page and the landing page. */
export function Levels({ currency, heading = "h2" }: { currency: Currency; heading?: "h2" | "h3" }) {
  return (
    <>
      <ul className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-0">
        {LEVELS.map((l) => (
          <li key={l.id} className="lg:row-span-6 lg:grid lg:grid-rows-subgrid">
            <LevelCard level={l} currency={currency} heading={heading} />
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-6 max-w-2xl text-center text-sm text-[#6e5f53]">
        <p>
          Prices in {currency === "MMK" ? "Myanmar kyat (MMK)" : "US dollars (USD)"}, per invitation. Still deciding?{" "}
          <Link href="/showcase" className="underline decoration-[#a8823f] underline-offset-4 hover:text-[#1f1b18]">
            Browse the designs
          </Link>{" "}
          first.
        </p>
      </div>
    </>
  );
}


function LevelCard({ level: l, currency, heading: H }: { level: Level; currency: Currency; heading: "h2" | "h3" }) {
  const offer = l.prices[currency];
  const price = offer.launch;
  const dark = l.featured;
  return (
    <article
      aria-labelledby={`level-${l.id}`}
      className={`relative flex h-full flex-col rounded-2xl p-7 sm:p-8 lg:row-span-6 lg:grid lg:grid-rows-subgrid lg:gap-0 ${
        dark
          ? "bg-[#2f2925] text-[#f6f1e7] shadow-[0_30px_60px_-30px_rgba(47,41,37,.8)]"
          : "border border-[#2f2925]/12 bg-white shadow-[0_16px_36px_-28px_rgba(47,41,37,.6)]"
      }`}
    >
      {l.badge && (
        <span
          className={`caps absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1.5 text-[0.62rem] whitespace-nowrap ${
            dark ? "bg-[#d9c49a] text-[#2f2925]" : "border border-[#a8823f]/50 bg-[#fbf8f2] text-[#7f6129]"
          }`}
        >
          {l.badge}
        </span>
      )}

      <div className="flex items-baseline justify-between gap-3">
        <p className={`caps ${dark ? "text-[#d9c49a]" : "text-[#8a7766]"}`}>Level {l.id}</p>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            dark ? "bg-[#a8823f] text-white" : "bg-[#a8823f]/12 text-[#7f6129]"
          }`}
        >
          {discountOf(offer)}% off
        </span>
      </div>
      <H id={`level-${l.id}`} className={`script mt-2 text-5xl leading-none ${dark ? "text-[#f6f1e7]" : "text-[#1f1b18]"}`}>
        {l.name}
      </H>
      <p className={`mt-3 text-[1.02rem] ${dark ? "text-[#e6dccb]" : "text-[#5c5048]"}`}>{l.forWho}</p>

      <div className="mt-6">
        <p className={`text-sm line-through ${dark ? "text-[#b9ad9c]" : "text-[#8a7766]"}`}>
          <span className="sr-only">Usual price </span>
          {fmt(offer.usual)} {currency}
        </p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="sr-only">Launch price </span>
          <span className={`font-display text-5xl font-semibold tracking-tight ${dark ? "text-white" : "text-[#1f1b18]"}`}>
            {fmt(price)}
          </span>
          <span className={`text-sm ${dark ? "text-[#e6dccb]" : "text-[#5c5048]"}`}>{currency}</span>
        </p>
        <p className={`mt-1 text-sm font-medium ${dark ? "text-[#d9c49a]" : "text-[#7f6129]"}`}>
          You save {fmt(offer.usual - price)} {currency}
        </p>
      </div>

      <a
        href={MESSENGER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-7 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 font-medium transition ${
          dark
            ? "bg-[#d9c49a] text-[#2f2925] hover:bg-[#e6d4ad]"
            : "border border-[#2f2925]/30 text-[#2f2925] hover:border-[#2f2925] hover:bg-[#2f2925] hover:text-[#f6f1e7]"
        }`}
      >
        Choose Level {l.id}
        <ArrowRight className="size-4" aria-hidden />
      </a>

      <div>
        <span className={`mt-8 block h-px ${dark ? "bg-[#f6f1e7]/15" : "bg-[#2f2925]/10"}`} aria-hidden />
        <p className={`mt-6 text-sm font-medium ${dark ? "text-[#d9c49a]" : "text-[#7f6129]"}`}>{l.intro}</p>
        <ul className="mt-3 space-y-2.5">
          {l.features.map((f) => (
            <li key={f} className="flex gap-3 text-[0.98rem] leading-snug">
              <Check className={`mt-0.5 size-4 shrink-0 ${dark ? "text-[#d9c49a]" : "text-[#a8823f]"}`} aria-hidden />
              <span className={dark ? "text-[#f1e9dc]" : "text-[#2f2925]"}>{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

