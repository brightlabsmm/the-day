"use client";

/*
 * Opening screens for the Envelope and Scratch designs. The page content is
 * rendered underneath (inert, so it cannot be tabbed to) and the overlay
 * fades away once the guest opens it. "Skip" and a plain button are always
 * available, so nobody has to scratch or hunt for the seal.
 */
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/numerals";
import { s } from "@/lib/i18n/strings";
import { GATE_OPENED_EVENT } from "@/components/invite/music-player";
import { KanoteCard, MoatOoCartoucheSvg, RoyalCrestSvg } from "./shwezawa-ornaments";
import { dispatchShweZawaBurst } from "./shwezawa-effects";

type Props = {
  kind:
    | "envelope" | "scratch" | "theatre" | "shutters" | "silk" | "midnight" | "lantern" | "polaroid" | "botanical" | "artdeco" | "sunrise" | "spotlight"
    | "garden" | "ribbon" | "renewal" | "scrapbook" | "letters" | "shwezawa";
  slug: string;
  token: string | null;
  locale: Locale;
  monogram: string;
  coverSrc: string | null;
  guestLabel: string;
  dateLabel: string;
  /** Couple names and place, shown on the theatre curtain. */
  names?: { one: string; two: string };
  place?: string;
  onOpenAction: (slug: string, token: string) => Promise<void>;
  /** Showcase preview: ignore and never save the "already opened" flag. */
  preview?: boolean;
  children: ReactNode;
};

/** True once the guest has opened the gate, so page content can start its entrance then, not behind the overlay. */
const GateOpenContext = createContext(true);
export const useGateOpen = () => useContext(GateOpenContext);

export function Gate({ kind, slug, token, locale, monogram, coverSrc, guestLabel, dateLabel, names, place, onOpenAction, preview: _preview = false, children }: Props) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<"sealed" | "opening" | "open">("sealed");
  const [, startTransition] = useTransition();
  const isOpen = phase === "open";

  useEffect(() => {
    if (isOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [isOpen]);

  const finish = useCallback(() => {
    setPhase("open");
    window.scrollTo(0, 0);
  }, []);

  // The open is recorded when the guest acts, not on page load, so link-preview bots do not count.
  const record = useCallback(() => {
    if (token) startTransition(() => onOpenAction(slug, token));
  }, [onOpenAction, slug, token]);

  const begin = useCallback(() => {
    if (phase !== "sealed") return;
    window.dispatchEvent(new Event(GATE_OPENED_EVENT));
    record();
    if (reduceMotion) finish();
    else setPhase("opening");
  }, [finish, phase, record, reduceMotion]);

  const skip = useCallback(() => {
    if (phase === "open") return;
    window.dispatchEvent(new Event(GATE_OPENED_EVENT));
    record();
    finish();
  }, [finish, phase, record]);

  // The shutters open by themselves after a moment, like a window being thrown open.
  // This does not count as the guest opening their link; their first tap or scroll does.
  useEffect(() => {
    if ((kind !== "shutters" && kind !== "spotlight") || isOpen || phase !== "sealed") return;
    const id = window.setTimeout(() => (reduceMotion ? finish() : setPhase("opening")), kind === "spotlight" ? 3200 : 1300);
    return () => window.clearTimeout(id);
  }, [kind, isOpen, phase, reduceMotion, finish]);

  return (
    <>
      <div inert={!isOpen} aria-hidden={!isOpen}>
        <GateOpenContext value={isOpen}>{children}</GateOpenContext>
      </div>

      {!isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={s("openInvitation", locale)}
          lang={locale}
          className="fixed inset-0 z-50 overflow-hidden"
          animate={{ opacity: phase === "opening" ? 0 : 1 }}
          transition={{ duration: 0.7, delay: phase === "opening" ? (kind === "envelope" ? 1.1 : kind === "theatre" ? 1.5 : kind === "shutters" ? 1.9 : kind === "silk" ? 1.2 : kind === "midnight" ? 1.4 : kind === "lantern" ? 1.5 : kind === "polaroid" ? 1.1 : kind === "botanical" ? 1.3 : kind === "artdeco" ? 1.2 : kind === "sunrise" ? 1.6 : kind === "spotlight" ? 1.5 : kind === "garden" ? 1.4 : kind === "ribbon" ? 1.2 : kind === "renewal" ? 1.4 : kind === "scrapbook" ? 1.6 : kind === "letters" ? 1.4 : kind === "shwezawa" ? 1.15 : 0.9) : 0, ease: "easeOut" }}
          onAnimationComplete={() => {
            if (phase === "opening") finish();
          }}
        >
          {kind === "garden" ? (
            <GardenFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} coverSrc={coverSrc} />
          ) : kind === "ribbon" ? (
            <RibbonFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "renewal" ? (
            <RenewalFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} monogram={monogram} />
          ) : kind === "letters" ? (
            <LettersFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} />
          ) : kind === "scrapbook" ? (
            <ScrapbookFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} guestLabel={guestLabel} />
          ) : kind === "spotlight" ? (
            <SpotlightFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "botanical" ? (
            <BotanicalFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "artdeco" ? (
            <ArtDecoFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "sunrise" ? (
            <SunriseFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "polaroid" ? (
            <PolaroidFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} coverSrc={coverSrc} />
          ) : kind === "lantern" ? (
            <LanternFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "midnight" ? (
            <MidnightFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "silk" ? (
            <SilkFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "shutters" ? (
            <ShuttersFace
              opening={phase === "opening"}
              onOpen={begin}
              locale={locale}
              monogram={monogram}
              names={names}
              dateLabel={dateLabel}
              place={place}
            />
          ) : kind === "theatre" ? (
            <TheatreFace
              opening={phase === "opening"}
              onOpen={begin}
              locale={locale}
              monogram={monogram}
              names={names}
              dateLabel={dateLabel}
              place={place}
            />
          ) : kind === "shwezawa" ? (
            <ShweZawaFace opening={phase === "opening"} onOpen={begin} locale={locale} names={names} dateLabel={dateLabel} place={place} />
          ) : kind === "envelope" ? (
            <EnvelopeFace opening={phase === "opening"} onOpen={begin} locale={locale} monogram={monogram} guestLabel={guestLabel} />
          ) : (
            <ScratchFace
              opening={phase === "opening"}
              onOpen={begin}
              locale={locale}
              monogram={monogram}
              coverSrc={coverSrc}
              dateLabel={dateLabel}
              names={names}
              place={place}
            />
          )}
          <button
            type="button"
            onClick={skip}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10 rounded-full bg-black/60 px-4 py-2 text-[0.65rem] tracking-[0.2em] text-white uppercase backdrop-blur [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case"
          >
            {s("skip", locale)}
          </button>
        </motion.div>
      )}
    </>
  );
}

/* ── Envelope ───────────────────────────────────────────────── */

function WaxSeal({ monogram }: { monogram: string }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full drop-shadow-[0_6px_10px_rgba(90,60,30,0.35)]" aria-hidden>
      <defs>
        <radialGradient id="wax" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#ecd9b0" />
          <stop offset="0.55" stopColor="#cdaa72" />
          <stop offset="1" stopColor="#a8834c" />
        </radialGradient>
      </defs>
      <path
        d="M60 5c10 0 14 8 24 9 9 1 17 6 18 16 1 8 9 12 9 22 0 9-7 13-9 21-2 10-8 18-18 20-9 2-14 9-24 9s-15-7-24-9c-10-2-16-10-18-20-2-8-9-12-9-21 0-10 8-14 9-22 1-10 9-15 18-16 10-1 14-9 24-9Z"
        fill="url(#wax)"
      />
      <circle cx="60" cy="60" r="39" fill="none" stroke="#8d6a37" strokeOpacity="0.45" strokeWidth="2" />
      <circle cx="60" cy="60" r="35.5" fill="none" stroke="#f7ebcb" strokeOpacity="0.55" />
      <text
        x="60"
        y="69"
        textAnchor="middle"
        fontSize="25"
        fill="#8a6736"
        // Constrains the monogram to a safe width inside the circle (diameter ~71) regardless of
        // which font is active: the fallback serif can render wider than Playfair Display before
        // it finishes loading, which would otherwise push letters outside the wax seal for a moment.
        textLength="54"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: "var(--font-playfair), serif", textShadow: "0 1px 0 rgba(255,240,205,.6)" }}
      >
        {monogram.replace("&", " & ")}
      </text>
      {/* two small sprigs under the letters */}
      <g fill="none" stroke="#8d6a37" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round">
        <path d="M42 82c7 5 13 6 18 6s11-1 18-6" />
        <path d="M49 84c-2-3-1-6 1-8M56 87c-1-3 0-6 2-8M71 84c2-3 1-6-1-8M64 87c1-3 0-6-2-8" />
      </g>
    </svg>
  );
}

function EnvelopeFace({
  opening,
  onOpen,
  locale,
  monogram,
  guestLabel,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  monogram: string;
  guestLabel: string;
}) {
  return (
    <div className="relative h-full w-full bg-[#f4ecdd]">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,rgba(255,252,244,.8),transparent_70%),var(--grain)]"
      />
      {/* the folds of the envelope */}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <polygon points="0,0 0,100 50,55" fill="#efe5d2" />
        <polygon points="100,0 100,100 50,55" fill="#efe5d2" />
        <polygon points="0,100 100,100 50,55" fill="#e9dcc5" />
        <g stroke="#d9c8a8" strokeWidth="0.25" fill="none" vectorEffect="non-scaling-stroke">
          <path d="M0 0 50 55 100 0M0 100 50 55 100 100" />
        </g>
      </svg>
      {/* the flap */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#f8f1e3,#efe4cf)] shadow-[0_8px_18px_rgba(90,60,30,.18)]"
        style={{
          clipPath: "polygon(0 0, 100% 0, 50% 55%)",
          transformOrigin: "top",
          transform: opening ? "perspective(1400px) rotateX(180deg)" : "perspective(1400px) rotateX(0deg)",
          backfaceVisibility: "hidden",
          transition: "transform 1s cubic-bezier(.22,1,.36,1)",
        }}
      />

      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("openInvitation", locale)}
        className="absolute left-1/2 top-[55%] size-[clamp(108px,30vw,150px)] -translate-x-1/2 -translate-y-1/2 transition duration-500 hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6736]"
        style={{ opacity: opening ? 0 : 1, scale: opening ? 0.85 : 1 }}
      >
        <WaxSeal monogram={monogram} />
      </button>

      <div className="absolute inset-x-0 bottom-[12%] text-center text-[#6a5340]">
        <p
          className={`tpl-display ${locale === "my" ? "text-[clamp(1.05rem,3.4vw,1.4rem)] leading-snug" : "text-[clamp(1.5rem,5vw,2.2rem)]"}`}
          style={{ fontFamily: locale === "my" ? "var(--font-myanmar)" : "var(--font-cormorant), serif" }}
        >
          {s("clickToOpen", locale)}
        </p>
        {/* A personal greeting only for a guest with their own link; the generic "Dear Honoured Guest" is left out. */}
        {guestLabel !== s("guestFallback", locale) && (
          <p className={`mt-2 opacity-70 ${locale === "my" ? "text-[0.75rem]" : "text-[0.85rem]"}`}>
            {s("dear", locale)} {guestLabel}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── Scratch ────────────────────────────────────────────────── */

function ScratchFace({
  opening,
  onOpen,
  locale,
  monogram,
  coverSrc,
  dateLabel,
  names,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  monogram: string;
  coverSrc: string | null;
  dateLabel: string;
  names?: { one: string; two: string };
  place?: string;
}) {
  const serif = { fontFamily: "var(--font-playfair), serif" } as const;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#e9dfcc]">
      {coverSrc && <Image src={coverSrc} alt="" fill priority sizes="100vw" className="object-cover" />}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,240,.35),rgba(255,250,240,.05) 45%,rgba(255,250,240,.5))]" />
      {/* a thin arch and ring frame the scratch circle */}
      <svg aria-hidden viewBox="0 0 300 560" preserveAspectRatio="xMidYMid meet" className="pointer-events-none absolute top-[6%] left-1/2 h-[64%] -translate-x-1/2 opacity-80">
        <path d="M20 540 V150 A130 130 0 0 1 280 150 V540" fill="none" stroke="#fffaf0" strokeOpacity=".85" strokeWidth="1.5" />
        <circle cx="150" cy="300" r="118" fill="none" stroke="#fffaf0" strokeOpacity=".7" strokeWidth="1.2" />
      </svg>

      <div className="relative flex flex-col items-center px-4 text-center">
        <p className="text-[0.7rem] tracking-[0.34em] text-[#5b4a2c] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{s("scratchTitle", locale)}</p>

        <div className="relative mt-5 size-[min(62vw,260px)]">
          {/* what is under the coating */}
          <div className="absolute inset-0 grid place-items-center rounded-full bg-[#fffaf0] shadow-[0_10px_30px_rgba(91,74,44,.3)]">
            <div className="px-3 text-[#5b4a2c]">
              <p className="text-[clamp(1.5rem,7vw,2.1rem)] leading-tight" style={serif}>
                {names ? `${names.one} & ${names.two}` : monogram.replace("&", " & ")}
              </p>
            </div>
          </div>
          <ScratchCanvas locale={locale} done={opening} onReveal={onOpen} />
        </div>

        <button
          type="button"
          onClick={onOpen}
          disabled={opening}
          className="mt-8 rounded-full bg-[#b79b63] px-9 py-3.5 text-[0.75rem] tracking-[0.24em] text-white uppercase shadow-[0_12px_26px_-12px_rgba(91,74,44,.9)] transition hover:bg-[#9c8147] [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case"
        >
          {s("youAreInvited", locale)}
        </button>
        <p className="mt-5 text-[1.05rem] text-[#5b4a2c]" style={serif}>
          {dateLabel}
        </p>
        {place && <p className="mt-1 text-[0.95rem] text-[#5b4a2c]/85" style={serif}>{place}</p>}
      </div>
    </div>
  );
}

function ScratchCanvas({ locale, done, onReveal }: { locale: Locale; done: boolean; onReveal: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const fired = useRef(false);
  const text = s("scratchHint", locale);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvas.clientWidth * dpr;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = ctx.createRadialGradient(size * 0.35, size * 0.3, size * 0.05, size / 2, size / 2, size * 0.75);
    g.addColorStop(0, "#f7efdc");
    g.addColorStop(0.55, "#e6d3a8");
    g.addColorStop(1, "#c9ad76");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // a light dusting of sparkles
    const c = size / 2;
    const k = size / 300;
    for (let i = 0; i < 90; i++) {
      const x = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const y = ((Math.sin(i * 78.233) * 12345.6789) % 1 + 1) % 1;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.12})`;
      ctx.beginPath();
      ctx.arc(x * size, y * size, (0.8 + (i % 3) * 0.7) * k, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(91,74,44,.85)";
    ctx.font = `${12 * k}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${3 * k}px`;
    ctx.fillText(text.toUpperCase(), c, c + 4 * k);
  }, [text]);

  const coverage = useCallback(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return 0;
    const { width: w, height: h } = canvas;
    const data = ctx.getImageData(0, 0, w, h).data;
    const r = w / 2;
    let total = 0;
    let clear = 0;
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        if ((x - r) ** 2 + (y - r) ** 2 > r * r) continue;
        total++;
        if (data[(y * w + x) * 4 + 3] < 40) clear++;
      }
    }
    return total ? clear / total : 0;
  }, []);

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !e.buttons) {
      last.current = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const p = { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sx };
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 38 * sx;
    ctx.beginPath();
    ctx.moveTo(last.current?.x ?? p.x, last.current?.y ?? p.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (++moves.current % 6 === 0 && !fired.current && coverage() > 0.42) {
      fired.current = true;
      onReveal();
    }
  };

  return (
    <canvas
      ref={ref}
      aria-hidden
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = null;
        scratch(e);
      }}
      onPointerMove={scratch}
      onPointerUp={() => (last.current = null)}
      className={`absolute inset-0 size-full touch-none cursor-pointer rounded-full shadow-[inset_0_0_0_2px_rgba(255,255,255,.7)] transition-opacity duration-700 ${done ? "opacity-0" : "opacity-100"}`}
    />
  );
}

/* ── Theatre ────────────────────────────────────────────────── */

const VELVET =
  "repeating-linear-gradient(90deg,#4f0c18 0,#7b1727 14px,#5d0f1d 28px,#3f0911 42px), linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%,rgba(0,0,0,.25))";

function TheatreFace({
  opening,
  onOpen,
  locale,
  monogram,
  names,
  dateLabel,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  monogram: string;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
}) {
  const curtain = (side: "left" | "right") => (
    <div
      aria-hidden
      className={`absolute top-0 bottom-0 w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
      style={{
        backgroundImage: VELVET,
        backgroundBlendMode: "multiply",
        boxShadow: side === "left" ? "12px 0 30px rgba(0,0,0,.55)" : "-12px 0 30px rgba(0,0,0,.55)",
        transform: `translateX(${opening ? "0%" : side === "left" ? "-84%" : "84%"})`,
        transition: "transform 1.3s cubic-bezier(.65,0,.35,1)",
      }}
    />
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#150a08] text-[#f1e4c8]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_58%_at_50%_36%,#5a3422,#1d0f0a_72%,#0e0705)]" />
      {/* the stage floor */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[13%] border-t border-[#b8913f]/60 bg-[linear-gradient(180deg,#3d2112,#160b06)]"
      />

      <div className="relative z-0 flex h-full flex-col items-center justify-center px-6 text-center">
        <span
          aria-hidden
          className="grid size-14 place-items-center border border-[#c9a45a] text-[1.1rem] tracking-[0.12em] text-[#e2c887]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          {monogram.replace("&", "")}
        </span>
        <p className="mt-6 text-[0.62rem] tracking-[0.32em] text-[#d9bf86] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case [&:lang(my)]:text-sm">
          {s("theatreTogether", locale)}
        </p>
        <p className="tpl-script mt-4 text-[clamp(2.8rem,10vw,4.6rem)] text-[#f4e7c9]">
          {names?.one}
          <span className="block text-[0.5em] text-[#c9a45a]">&amp;</span>
          {names?.two}
        </p>
        <p className="mt-4 text-[0.62rem] tracking-[0.3em] text-[#d9bf86] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case [&:lang(my)]:text-sm">
          {s("theatreInvite", locale)}
        </p>
        <p className="mt-4 text-[0.8rem] tracking-[0.28em] text-[#f1e4c8] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">
          {dateLabel}
        </p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] text-[#b9a47a] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <button
          type="button"
          onClick={onOpen}
          disabled={opening}
          className="relative z-10 mt-10 border border-[#c9a45a] px-7 py-3 text-[0.7rem] tracking-[0.26em] text-[#f1e4c8] uppercase transition hover:bg-[#c9a45a] hover:text-[#2a140d] [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case"
        >
          {s("theatreEnter", locale)}
        </button>
      </div>

      {curtain("left")}
      {curtain("right")}
      {/* the valance across the top */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[7%] border-b-2 border-[#c9a45a]/70 shadow-[0_8px_18px_rgba(0,0,0,.5)]"
        style={{ backgroundImage: VELVET, backgroundBlendMode: "multiply" }}
      />
    </div>
  );
}

/* ── Shutters ───────────────────────────────────────────────── */

function ShutterDoor({ side, opening }: { side: "left" | "right"; opening: boolean }) {
  const left = side === "left";
  return (
    <div
      aria-hidden
      className="tpl-planks absolute top-0 bottom-0 w-[47%] shadow-[inset_0_0_0_6px_#123a7a,inset_0_0_46px_rgba(0,0,0,.3),0_0_30px_rgba(0,0,0,.25)]"
      style={{
        [left ? "left" : "right"]: "3%",
        transformOrigin: left ? "left center" : "right center",
        transform: `perspective(1700px) rotateY(${opening ? (left ? -104 : 104) : 0}deg)`,
        transition: "transform 1.8s cubic-bezier(.45,0,.2,1)",
      }}
    >
      {/* brass hinges on the outer edge */}
      {[10, 50, 90].map((top) => (
        <span
          key={top}
          className="absolute h-[7%] w-[9%] rounded-sm bg-gradient-to-b from-[#e7c777] to-[#a8802f] shadow"
          style={{ top: `${top}%`, [left ? "left" : "right"]: 0 }}
        />
      ))}
      {/* the handle, on the inner edge */}
      <svg viewBox="0 0 40 90" className="absolute top-1/2 h-[16%] -translate-y-1/2" style={{ [left ? "right" : "left"]: "6%" }}>
        <defs>
          <linearGradient id={`brass-${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3d98f" />
            <stop offset="1" stopColor="#a8802f" />
          </linearGradient>
        </defs>
        <path d="M12 8h16v50l8 18" fill="none" stroke={`url(#brass-${side})`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="10" r="6" fill={`url(#brass-${side})`} />
      </svg>
    </div>
  );
}

function ShuttersFace({
  opening,
  onOpen,
  locale,
  monogram,
  names,
  dateLabel,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  monogram: string;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f6f1e8]">
      {/* the view behind the shutters: sun, sky and sea */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#eaf4fb,#c4dff1_55%,#8fbde0_55%,#6aa3d2)]" />
      <div aria-hidden className="absolute top-[18%] left-1/2 size-[38vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fffef2,rgba(255,250,220,0)_70%)]" />
      <div className="absolute inset-x-0 top-[26%] px-6 text-center text-[#1e4f9c]">
        <p className="text-[0.65rem] tracking-[0.3em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case [&:lang(my)]:text-sm">{s("shuttersWelcome", locale)}</p>
        <p className="tpl-script mt-3 text-[clamp(2.8rem,10vw,4.8rem)]">
          {names?.one}
          <span className="mx-[0.25em] text-[0.6em] text-[#d9487a]">&amp;</span>
          {names?.two}
        </p>
        <p className="mt-4 text-[0.8rem] tracking-[0.24em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.18em] text-[#6f819f] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <span className="sr-only">{monogram}</span>
      </div>

      {/* whitewashed wall either side of the doors */}
      <div aria-hidden className="absolute inset-y-0 left-0 w-[3%] bg-[#f6f1e8]" />
      <div aria-hidden className="absolute inset-y-0 right-0 w-[3%] bg-[#f6f1e8]" />

      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("openInvitation", locale)}
        className="absolute inset-0 z-10 cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-white"
      >
        <ShutterDoor side="left" opening={opening} />
        <ShutterDoor side="right" opening={opening} />
        <span
          className="absolute inset-x-0 bottom-[9%] text-center text-[0.72rem] tracking-[0.28em] text-white/90 uppercase transition-opacity duration-500 [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case [&:lang(my)]:text-sm"
          style={{ opacity: opening ? 0 : 1 }}
        >
          {s("tapToOpenShutters", locale)}
        </span>
      </button>
    </div>
  );
}

/* ── Silk ───────────────────────────────────────────────────── */

const SILK =
  "linear-gradient(112deg,rgba(255,255,255,.42) 0 7%,transparent 17% 29%,rgba(255,255,255,.3) 37%,transparent 49% 60%,rgba(255,255,255,.36) 69%,transparent 81% 100%)," +
  "linear-gradient(76deg,rgba(176,128,106,.3) 0 9%,transparent 23% 39%,rgba(176,128,106,.22) 51%,transparent 65% 79%,rgba(176,128,106,.26) 89%,transparent 100%)," +
  "linear-gradient(180deg,#ebcbb9,#d6a891)";

/** A drape of blush silk with the names on it. It lifts away when the guest enters. */
function SilkFace({
  opening,
  onOpen,
  locale,
  names,
  dateLabel,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
}) {
  return (
    <div
      className="relative grid h-full w-full place-items-center px-6 text-center text-[#fff8f1]"
      style={{
        backgroundImage: SILK,
        transform: opening ? "translateY(-104%)" : "translateY(0)",
        transition: "transform 1.2s cubic-bezier(.65,0,.3,1)",
      }}
    >
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,rgba(255,255,255,.28),transparent_70%)]" />
      <div className="relative [text-shadow:0_1px_12px_rgba(110,66,48,.6)]">
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={{ fontFamily: "var(--font-cormorant), serif" }}>
          {names?.one}
        </p>
        <p className="my-1 text-[1.1rem] italic" style={{ fontFamily: "var(--font-cormorant), serif" }}>
          {s("and", locale)}
        </p>
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={{ fontFamily: "var(--font-cormorant), serif" }}>
          {names?.two}
        </p>
        <p className="mt-8 text-[0.75rem] tracking-[0.26em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] opacity-90 uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <button
          type="button"
          onClick={onOpen}
          disabled={opening}
          className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#7b8c6c] px-9 py-3.5 text-[0.72rem] tracking-[0.24em] text-white uppercase shadow-[0_12px_26px_-12px_rgba(70,90,60,.9)] transition hover:bg-[#5f6f52] [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case [&:lang(my)]:text-sm"
        >
          {s("enter", locale)} <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}

/* ── Midnight ───────────────────────────────────────────────── */

const unit = (n: number) => {
  const f = (Math.sin(n) * 43758.5453) % 1;
  return Math.round((f < 0 ? f + 1 : f) * 1000) / 10;
};
const STARS = Array.from({ length: 60 }, (_, i) => ({
  x: unit(i * 12.9898),
  y: unit(i * 78.233 + 3),
  r: 1 + ((i * 13) % 5) / 2,
  d: ((i * 17) % 30) / 10,
}));

/** A night sky with twinkling stars. Tapping the moon zooms into it and the sky fades to the page. */
function MidnightFace({
  opening,
  onOpen,
  locale,
  names,
  dateLabel,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
}) {
  const serif = { fontFamily: "var(--font-cormorant), serif" } as const;
  return (
    <div
      className="relative grid h-full w-full place-items-center overflow-hidden px-6 text-center text-[#f3e7c6]"
      style={{
        background: "radial-gradient(120% 90% at 50% 0%,#27386b 0%,#10193a 55%,#070b1d 100%)",
        transform: opening ? "scale(1.35)" : "scale(1)",
        transition: "transform 1.4s cubic-bezier(.65,0,.3,1)",
      }}
    >
      <style>{`@keyframes tw{0%,100%{opacity:.25}50%{opacity:1}}@media (prefers-reduced-motion:reduce){.tw{animation:none!important}}`}</style>
      <div aria-hidden className="absolute inset-0">
        {STARS.map((st, i) => (
          <span
            key={i}
            className="tw absolute rounded-full bg-[#fff4d0]"
            style={{ left: `${st.x}%`, top: `${st.y}%`, width: `${(st.r * 1.6).toFixed(1)}px`, height: `${(st.r * 1.6).toFixed(1)}px`, animation: `tw ${2.4 + (i % 4)}s ${st.d}s ease-in-out infinite` }}
          />
        ))}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          disabled={opening}
          aria-label={s("enter", locale)}
          className="mx-auto mb-8 block size-24 rounded-full shadow-[0_0_60px_10px_rgba(243,226,176,.45)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3e2b0]"
          style={{ background: "radial-gradient(circle at 36% 34%,#fff8e0,#f3e2b0 55%,#c9ad6b)" }}
        >
          <span aria-hidden className="block size-full rounded-full" style={{ background: "radial-gradient(circle at 70% 62%,rgba(150,120,60,.35) 0 14%,transparent 15%),radial-gradient(circle at 30% 70%,rgba(150,120,60,.25) 0 10%,transparent 11%)" }} />
        </button>
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
          {names?.one}
        </p>
        <p className="my-1 text-[1.1rem] text-[#d9b66a] italic" style={serif}>
          {s("and", locale)}
        </p>
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
          {names?.two}
        </p>
        <p className="mt-7 text-[0.75rem] tracking-[0.26em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] text-[#b9c4e6] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <p className="mt-8 text-[0.7rem] tracking-[0.3em] text-[#d9b66a] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{s("tapMoon", locale)}</p>
      </div>
    </div>
  );
}

/* ── Lantern ────────────────────────────────────────────────── */

const LANTERNS = Array.from({ length: 14 }, (_, i) => ({
  x: unit(i * 9.1 + 1),
  y: 8 + unit(i * 4.7 + 2) * 0.8,
  s: 0.5 + unit(i * 3.3) / 100,
  d: unit(i * 6.1) / 25,
}));

/** A dusk sky of paper lanterns. Tapping the big lantern lets it go and the whole sky rises away. */
function LanternFace({
  opening,
  onOpen,
  locale,
  names,
  dateLabel,
  place,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
}) {
  const serif = { fontFamily: "var(--font-cormorant), serif" } as const;
  const body = "radial-gradient(circle at 50% 40%,#fff1c9,#ffb347 55%,#d9692e)";
  return (
    <div
      className="relative grid h-full w-full place-items-center overflow-hidden px-6 text-center text-[#ffe9cc]"
      style={{
        background: "linear-gradient(180deg,#1a0a1c 0%,#3a1630 45%,#8a3b3b 82%,#d9692e 100%)",
        transform: opening ? "translateY(-105%)" : "translateY(0)",
        transition: "transform 1.5s cubic-bezier(.55,0,.35,1)",
      }}
    >
      <style>{`@keyframes lf{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}@media (prefers-reduced-motion:reduce){.lf{animation:none!important}}`}</style>
      <div aria-hidden className="absolute inset-0">
        {LANTERNS.map((l, i) => (
          <span
            key={i}
            className="lf absolute block rounded-[42%_42%_38%_38%] shadow-[0_0_26px_6px_rgba(255,179,71,.5)]"
            style={{ left: `${l.x}%`, top: `${l.y + (i % 5) * 14}%`, width: `${(l.s * 26).toFixed(1)}px`, height: `${(l.s * 34).toFixed(1)}px`, background: body, opacity: 0.55 + (i % 4) * 0.12, animation: `lf ${4 + (i % 4)}s ${l.d.toFixed(1)}s ease-in-out infinite` }}
          />
        ))}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          disabled={opening}
          aria-label={s("enter", locale)}
          className="lf mx-auto mb-8 block h-28 w-[5.2rem] rounded-[42%_42%_38%_38%] shadow-[0_0_70px_14px_rgba(255,179,71,.55)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd08a]"
          style={{ background: body, animation: "lf 5s ease-in-out infinite" }}
        >
          <span aria-hidden className="block size-full rounded-[inherit]" style={{ background: "repeating-linear-gradient(90deg,transparent 0 22%,rgba(120,50,20,.25) 22% 24%)" }} />
        </button>
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
          {names?.one}
        </p>
        <p className="my-1 text-[1.1rem] text-[#ffb347] italic" style={serif}>
          {s("and", locale)}
        </p>
        <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
          {names?.two}
        </p>
        <p className="mt-7 text-[0.75rem] tracking-[0.26em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] text-[#f0c9a8] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <p className="mt-8 text-[0.7rem] tracking-[0.3em] text-[#ffd08a] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{s("tapLantern", locale)}</p>
      </div>
    </div>
  );
}

/* ── Polaroid ───────────────────────────────────────────────── */

/** Kraft paper with a polaroid of the couple. The photo develops on arrival; tapping it flips it up and away. */
function PolaroidFace({
  opening,
  onOpen,
  locale,
  names,
  dateLabel,
  place,
  coverSrc,
}: {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
  coverSrc: string | null;
}) {
  const script = { fontFamily: "var(--font-script), var(--font-cormorant), serif" } as const;
  return (
    <div
      className="relative grid h-full w-full place-items-center overflow-hidden px-6 text-center text-[#2f2d2a]"
      style={{
        background: "radial-gradient(90% 70% at 50% 40%,#e9dcc2,#d3bf9b)",
        transform: opening ? "translateY(-30%) scale(1.2)" : "none",
        transition: "transform 1.1s cubic-bezier(.65,0,.3,1)",
      }}
    >
      <style>{`@keyframes dev{from{filter:blur(14px) brightness(1.6) saturate(.2);opacity:.5}to{filter:none;opacity:1}}@media (prefers-reduced-motion:reduce){.dev{animation:none!important}}`}</style>
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="relative block w-[min(72vw,19rem)] -rotate-3 bg-white p-3 pb-14 shadow-[0_28px_50px_-18px_rgba(60,40,20,.7)] transition hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4533b]"
      >
        <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#e8d9a8]/80 shadow-sm" />
        <span className="dev relative block aspect-square overflow-hidden bg-[#2f2d2a]" style={{ animation: "dev 2.4s ease-out both" }}>
          {coverSrc ? (
            <Image src={coverSrc} alt="" fill sizes="304px" priority className="object-cover" />
          ) : (
            <span className="absolute inset-0 bg-[linear-gradient(135deg,#e6c9a8,#c9a074)]" />
          )}
        </span>
        <span className="absolute inset-x-3 bottom-3 block text-[1.55rem] leading-none text-[#2f2d2a]" style={script}>
          {names ? `${names.one} & ${names.two}` : ""}
        </span>
      </button>
      <div className="absolute inset-x-0 bottom-[9%] px-6">
        <p className="text-[0.75rem] tracking-[0.26em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
        {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] text-[#6e5f4a] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{place}</p>}
        <p className="mt-5 text-[0.7rem] tracking-[0.3em] text-[#b23a25] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{s("tapPolaroid", locale)}</p>
      </div>
    </div>
  );
}

/* ── Botanical, Art Deco, Sunrise ───────────────────────────── */

type FaceProps = {
  opening: boolean;
  onOpen: () => void;
  locale: Locale;
  names?: { one: string; two: string };
  dateLabel: string;
  place?: string;
};

function FaceText({ locale, names, dateLabel, place, tap, tone }: Omit<FaceProps, "opening" | "onOpen"> & { tap: string; tone: { accent: string; soft: string } }) {
  const serif = { fontFamily: "var(--font-cormorant), serif" } as const;
  return (
    <>
      <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
        {names?.one}
      </p>
      <p className="my-1 text-[1.1rem] italic" style={{ ...serif, color: tone.accent }}>
        {s("and", locale)}
      </p>
      <p className="text-[clamp(2.2rem,8vw,3.6rem)] leading-[1.15] tracking-[0.08em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={serif}>
        {names?.two}
      </p>
      <p className="mt-7 text-[0.75rem] tracking-[0.26em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case">{dateLabel}</p>
      {place && <p className="mt-1 text-[0.7rem] tracking-[0.2em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={{ color: tone.soft }}>{place}</p>}
      <p className="mt-8 text-[0.7rem] tracking-[0.3em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={{ color: tone.accent }}>{tap}</p>
    </>
  );
}

/** Two leafy halves slide apart like a garden gate. */
function BotanicalFace({ opening, onOpen, locale, names, dateLabel, place }: FaceProps) {
  const leaf = (flip: boolean) => (
    <svg aria-hidden viewBox="0 0 200 400" preserveAspectRatio="xMidYMid slice" className="size-full" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <rect width="200" height="400" fill="#dfe8d0" />
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cx={20 + ((i * 53) % 150)} cy={14 + i * 25} rx="42" ry="14" fill={i % 3 === 0 ? "#6f8f62" : i % 3 === 1 ? "#8aa877" : "#a9c096"} transform={`rotate(${-32 + ((i * 37) % 64)} ${20 + ((i * 53) % 150)} ${14 + i * 25})`} opacity=".92" />
      ))}
      <path d="M0 0 C60 120 20 260 90 400" stroke="#4f6f48" strokeWidth="3" fill="none" />
    </svg>
  );
  const move = (dir: number) => ({ transform: opening ? `translateX(${dir * 100}%)` : "none", transition: "transform 1.3s cubic-bezier(.65,0,.3,1)" });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#f4f6ee] text-[#2f4a34]">
      <div className="absolute inset-y-0 left-0 w-1/2" style={move(-1)}>{leaf(false)}</div>
      <div className="absolute inset-y-0 right-0 w-1/2" style={move(1)}>{leaf(true)}</div>
      <button type="button" onClick={onOpen} disabled={opening} aria-label={s("enter", locale)} className="relative rounded-[1.5rem_0.4rem_1.5rem_0.4rem] bg-[#f4f6ee]/95 px-10 py-9 text-center shadow-[0_20px_40px_-20px_rgba(47,74,52,.6)] transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3f6b45]" style={{ opacity: opening ? 0 : 1, transition: "opacity .5s" }}>
        <FaceText locale={locale} names={names} dateLabel={dateLabel} place={place} tap={s("tapBotanical", locale)} tone={{ accent: "#3f6b45", soft: "#6f8574" }} />
      </button>
    </div>
  );
}

/** A black-and-gold sunburst gate that splits down the middle. */
function ArtDecoFace({ opening, onOpen, locale, names, dateLabel, place }: FaceProps) {
  const burst = (side: "l" | "r") => (
    <svg aria-hidden viewBox="0 0 200 400" preserveAspectRatio="xMidYMid slice" className="size-full">
      <rect width="200" height="400" fill="#0b0b0d" />
      <g stroke="#d4af37" strokeWidth="1.2" opacity=".85" fill="none">
        {Array.from({ length: 13 }, (_, i) => {
          const a = (-90 + i * 15) * (Math.PI / 180);
          const x = side === "l" ? 200 : 0;
          return <line key={i} x1={x} y1="200" x2={(x + Math.cos(a + (side === "l" ? Math.PI : 0)) * 260).toFixed(1)} y2={(200 + Math.sin(a + (side === "l" ? Math.PI : 0)) * 260).toFixed(1)} />;
        })}
        {[30, 60, 90, 120].map((r) => (
          <circle key={r} cx={side === "l" ? 200 : 0} cy="200" r={r} />
        ))}
      </g>
      <rect x="1" y="1" width="198" height="398" fill="none" stroke="#d4af37" strokeWidth="2" />
    </svg>
  );
  const move = (dir: number) => ({ transform: opening ? `translateX(${dir * 100}%)` : "none", transition: "transform 1.2s cubic-bezier(.7,0,.3,1)" });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#0b0b0d] text-[#ece6d6]">
      <div className="absolute inset-y-0 left-0 w-1/2" style={move(-1)}>{burst("l")}</div>
      <div className="absolute inset-y-0 right-0 w-1/2" style={move(1)}>{burst("r")}</div>
      <button type="button" onClick={onOpen} disabled={opening} aria-label={s("enter", locale)} className="relative border border-[#d4af37] bg-[#0b0b0d] px-10 py-9 text-center outline outline-1 outline-offset-4 outline-[#d4af37]/50 transition focus-visible:outline-2" style={{ opacity: opening ? 0 : 1, transition: "opacity .5s" }}>
        <FaceText locale={locale} names={names} dateLabel={dateLabel} place={place} tap={s("tapArtDeco", locale)} tone={{ accent: "#d4af37", soft: "#a49d8a" }} />
      </button>
    </div>
  );
}

/** A sun climbs over layered hills; the whole sky then fades away. */
function SunriseFace({ opening, onOpen, locale, names, dateLabel, place }: FaceProps) {
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden text-[#5a3a36]" style={{ background: "linear-gradient(180deg,#ffe9d6,#f7bfa2 70%,#f09a78)" }}>
      <div aria-hidden className="absolute bottom-[26%] left-1/2 size-56 rounded-full bg-[radial-gradient(circle,#fffbe8,#ffd9a0_60%,#ffb98a)] shadow-[0_0_90px_30px_rgba(255,200,140,.6)]" style={{ transform: `translate(-50%, ${opening ? "-160%" : "40%"})`, transition: "transform 1.6s cubic-bezier(.4,0,.2,1)" }} />
      <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[34%] w-full">
        <path d="M0 80 C80 40 140 90 220 60 C300 30 360 70 400 56 V200 H0Z" fill="#e9a481" />
        <path d="M0 120 C90 90 150 130 230 108 C310 86 360 120 400 110 V200 H0Z" fill="#cf7a5a" />
        <path d="M0 160 C100 140 170 170 250 154 C320 140 370 160 400 152 V200 H0Z" fill="#a95a41" />
      </svg>
      <button type="button" onClick={onOpen} disabled={opening} aria-label={s("enter", locale)} className="relative -mt-20 text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#c4603a]" style={{ opacity: opening ? 0 : 1, transition: "opacity .6s" }}>
        <FaceText locale={locale} names={names} dateLabel={dateLabel} place={place} tap={s("tapSunrise", locale)} tone={{ accent: "#c4603a", soft: "#a07a70" }} />
      </button>
    </div>
  );
}

/** Dark olive velvet curtains with a spotlight on the names. They open by themselves, or on tap. */
function SpotlightFace({ opening, onOpen, locale, names }: FaceProps) {
  const velvet =
    "repeating-linear-gradient(90deg,rgba(0,0,0,.55) 0 6px,rgba(120,125,70,.16) 14px,rgba(0,0,0,.45) 26px),linear-gradient(180deg,#14150c,#272a15)";
  const move = (dir: number) => ({ transform: opening ? `translateX(${dir * 101}%)` : "none", transition: "transform 1.5s cubic-bezier(.7,0,.25,1)" });
  const serif = { fontFamily: "var(--font-playfair), serif" } as const;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#0b0b07] text-[#e8d9a8]">
      <div aria-hidden className="absolute inset-y-0 left-0 w-1/2" style={{ backgroundImage: velvet, ...move(-1) }} />
      <div aria-hidden className="absolute inset-y-0 right-0 w-1/2" style={{ backgroundImage: velvet, ...move(1) }} />
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 size-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle,rgba(214,200,110,.5) 0%,rgba(150,150,60,.25) 45%,transparent 68%)", opacity: opening ? 0 : 1, transition: "opacity 1s" }} />
      <button type="button" onClick={onOpen} disabled={opening} aria-label={s("enter", locale)} className="relative px-6 text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e8d9a8]" style={{ opacity: opening ? 0 : 1, transition: "opacity .6s" }}>
        <p className="text-[clamp(1.9rem,8vw,3rem)] leading-tight" style={serif}>
          {names ? `${names.one} & ${names.two}` : ""}
        </p>
      </button>
    </div>
  );
}

/* ── Sepia Garden ───────────────────────────────────────────── */

/** Fine film grain, drawn once as a tiny SVG noise tile. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** An old photograph still in its sepia haze; a tap develops it clear, then the page appears. */
function GardenFace({ opening, onOpen, locale, names, dateLabel, place, coverSrc }: FaceProps & { coverSrc: string | null }) {
  const script = { fontFamily: "var(--font-script), cursive" } as const;
  const serif = { fontFamily: "var(--font-cormorant), serif" } as const;
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#2a241d] text-[#f1e8d6]">
      {coverSrc && (
        <Image
          src={coverSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover [object-position:50%_18%]"
          style={{
            filter: opening ? "sepia(.45) contrast(1.05) brightness(.95) blur(0px)" : "sepia(1) contrast(.72) brightness(1.18) blur(9px)",
            transform: opening ? "scale(1)" : "scale(1.07)",
            transition: "filter 1.3s ease, transform 1.8s ease",
          }}
        />
      )}
      {/* The haze lifts as the photo develops. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(241,232,214,.5), rgba(42,36,29,.82) 78%)", opacity: opening ? 0.25 : 1, transition: "opacity 1.3s ease" }}
      />
      <div aria-hidden className="absolute inset-0 opacity-[.16] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      {/* A thin print border, like the edge of a photograph. */}
      <div aria-hidden className="absolute inset-3 border border-[#f1e8d6]/35 sm:inset-6" />
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="absolute inset-0 grid place-items-center px-6 text-center focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-[#f1e8d6]"
        style={{ opacity: opening ? 0 : 1, transition: "opacity .6s ease .35s" }}
      >
        <span className="block">
          <span className="block text-[0.72rem] tracking-[0.38em] uppercase [&:lang(my)]:tracking-normal" style={serif}>
            {dateLabel}
          </span>
          <span className="mt-4 block text-[clamp(3rem,12vw,5.4rem)] leading-[1.05] drop-shadow-[0_2px_18px_rgba(0,0,0,.45)]" style={script}>
            {names?.one} <span className="text-[0.6em]">&amp;</span> {names?.two}
          </span>
          {place && (
            <span className="mt-4 block text-[0.72rem] tracking-[0.3em] text-[#e2d6bf] uppercase [&:lang(my)]:tracking-normal" style={serif}>
              {place}
            </span>
          )}
          <span className="mt-10 inline-block border border-[#f1e8d6]/70 px-6 py-2.5 text-[0.68rem] tracking-[0.32em] uppercase [&:lang(my)]:tracking-normal" style={serif}>
            {s("tapGarden", locale)}
          </span>
        </span>
      </button>
    </div>
  );
}

/* ── Blue Ribbon ────────────────────────────────────────────── */

/** A cobalt silk bow; on opening its loops fall away and the knot lets go. */
function RibbonBow({ opening }: { opening: boolean }) {
  const part = (style: React.CSSProperties) => ({ ...style, transition: "transform .9s cubic-bezier(.6,0,.3,1), opacity .7s ease", transformBox: "fill-box" as const });
  return (
    <svg viewBox="0 0 200 140" className="w-[min(56vw,250px)] overflow-visible drop-shadow-[0_10px_14px_rgba(47,76,133,.35)]" aria-hidden>
      <defs>
        <linearGradient id="rb-silk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d8fcf" />
          <stop offset=".45" stopColor="#4468a6" />
          <stop offset="1" stopColor="#2f4c85" />
        </linearGradient>
      </defs>
      {/* Tails */}
      <g style={part({ transformOrigin: "50% 0%", transform: opening ? "translateY(40px) rotate(18deg)" : "none", opacity: opening ? 0 : 1 })}>
        <path d="M94 70 L70 132 L84 124 L92 138 L104 74Z" fill="url(#rb-silk)" />
      </g>
      <g style={part({ transformOrigin: "50% 0%", transform: opening ? "translateY(40px) rotate(-18deg)" : "none", opacity: opening ? 0 : 1 })}>
        <path d="M106 70 L130 132 L116 124 L108 138 L96 74Z" fill="url(#rb-silk)" />
      </g>
      {/* Loops */}
      <g style={part({ transformOrigin: "100% 50%", transform: opening ? "translateX(-60px) rotate(-55deg) scale(.6)" : "none", opacity: opening ? 0 : 1 })}>
        <path d="M100 62 C74 18 18 20 22 56 C26 92 76 86 100 62Z" fill="url(#rb-silk)" />
        <path d="M96 62 C76 36 42 36 42 56 C42 74 74 74 96 62Z" fill="#2f4c85" opacity=".45" />
      </g>
      <g style={part({ transformOrigin: "0% 50%", transform: opening ? "translateX(60px) rotate(55deg) scale(.6)" : "none", opacity: opening ? 0 : 1 })}>
        <path d="M100 62 C126 18 182 20 178 56 C174 92 124 86 100 62Z" fill="url(#rb-silk)" />
        <path d="M104 62 C124 36 158 36 158 56 C158 74 126 74 104 62Z" fill="#2f4c85" opacity=".45" />
      </g>
      {/* Knot */}
      <rect
        x="88"
        y="50"
        width="24"
        height="26"
        rx="7"
        fill="#3a5b98"
        style={part({ transformOrigin: "50% 50%", transform: opening ? "scale(0)" : "none", opacity: opening ? 0 : 1 })}
      />
    </svg>
  );
}

/** Blush pink with a cobalt silk ribbon tied across it; a tap unties the bow and the ribbon slides away. */
function RibbonFace({ opening, onOpen, locale, names, dateLabel, place }: FaceProps) {
  const names_ = { fontFamily: "var(--font-ribbon-names), cursive" } as const;
  const serif = { fontFamily: "var(--font-ribbon-serif), serif" } as const;
  const band = (dir: number) => ({
    background: "linear-gradient(180deg,#6d8fcf,#4468a6 45%,#2f4c85)",
    transform: opening ? `translateX(${dir * 105}%)` : "none",
    transition: "transform 1s cubic-bezier(.7,0,.3,1) .35s",
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f8e3e8] text-[#4468a6]">
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, #fdf1f4, transparent 70%)" }} />
      {/* The ribbon across the page, in two halves that slide out either side. */}
      <div aria-hidden className="absolute inset-x-0 top-[62%] h-11 -translate-y-1/2 shadow-[0_6px_14px_-6px_rgba(47,76,133,.5)]">
        <div className="absolute inset-y-0 left-0 w-1/2" style={band(-1)} />
        <div className="absolute inset-y-0 right-0 w-1/2" style={band(1)} />
      </div>
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-[#4468a6]"
      >
        <span className="absolute inset-x-0 top-[16%] block px-6 text-center" style={{ opacity: opening ? 0 : 1, transition: "opacity .5s" }}>
          <span className="block text-[0.72rem] tracking-[0.3em] uppercase [&:lang(my)]:tracking-normal" style={serif}>
            {dateLabel}
          </span>
          <span className="mt-3 block text-[clamp(3rem,13vw,5.6rem)] leading-[1.05]" style={names_}>
            {names?.one} &amp;
            <br />
            {names?.two}
          </span>
          {place && (
            <span className="mt-3 block text-[0.72rem] tracking-[0.24em] text-[#5f7fb6] uppercase [&:lang(my)]:tracking-normal" style={serif}>
              {place}
            </span>
          )}
        </span>
        <span className="absolute top-[62%] left-1/2 block -translate-x-1/2 -translate-y-[58%]">
          <RibbonBow opening={opening} />
        </span>
        <span
          className="absolute inset-x-0 top-[calc(62%+5.5rem)] block text-center text-[0.68rem] tracking-[0.32em] uppercase [&:lang(my)]:tracking-normal"
          style={{ ...serif, opacity: opening ? 0 : 1, transition: "opacity .4s" }}
        >
          {s("tapRibbon", locale)}
        </span>
      </button>
    </div>
  );
}

/* ── Golden Renewal ─────────────────────────────────────────── */

/** An olive-green cloth book cover stamped in gold; a tap swings it open on its spine. */
function RenewalFace({ opening, onOpen, locale, names, dateLabel, place, monogram }: FaceProps & { monogram: string }) {
  const [m1, m2] = monogram.split("&").map((x) => x.trim());
  const jost = { fontFamily: "var(--font-jost), sans-serif" } as const;
  const script = { fontFamily: "var(--font-script), cursive" } as const;
  const gold = "#dcc48a";
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#efe6cf]" style={{ perspective: "1800px" }}>
      {/* The first page, waiting under the cover. */}
      <div aria-hidden className="absolute inset-0 bg-[#faf3e1]" style={{ boxShadow: "inset 24px 0 40px -20px rgba(70,84,58,.35)" }} />
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="absolute inset-0 grid place-items-center px-6 text-center focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-[#dcc48a]"
        style={{
          background:
            "repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 1px,transparent 1px 4px),linear-gradient(135deg,#66775a,#55654a 55%,#46543a)",
          transformOrigin: "left center",
          transform: opening ? "rotateY(-108deg)" : "none",
          transition: "transform 1.4s cubic-bezier(.6,0,.25,1)",
          boxShadow: "inset 10px 0 18px -8px rgba(0,0,0,.45), 0 30px 60px -30px rgba(0,0,0,.6)",
          color: gold,
        }}
      >
        {/* Gold border, stamped into the cloth. */}
        <span aria-hidden className="pointer-events-none absolute inset-5 border border-[#dcc48a]/70 sm:inset-8" />
        <span aria-hidden className="pointer-events-none absolute inset-7 border border-[#dcc48a]/35 sm:inset-10" />
        <span className="relative block">
          <span className="mx-auto grid size-36 place-items-center rounded-full border border-[#dcc48a]/80 sm:size-44">
            <span className="flex items-baseline gap-3 text-[3.6rem] font-light leading-none sm:text-[4.4rem]" style={jost}>
              <span>{m1}</span>
              <span className="text-[0.45em] opacity-80">&amp;</span>
              <span>{m2}</span>
            </span>
          </span>
          <span className="mt-8 block text-[clamp(2rem,7vw,2.8rem)] leading-tight" style={script}>
            {names?.one} &amp; {names?.two}
          </span>
          <span className="mt-4 block text-[0.72rem] tracking-[0.32em] uppercase [&:lang(my)]:tracking-normal" style={jost}>
            {dateLabel}
          </span>
          {place && (
            <span className="mt-1 block text-[0.68rem] tracking-[0.24em] uppercase opacity-80 [&:lang(my)]:tracking-normal" style={jost}>
              {place}
            </span>
          )}
          <span className="mt-9 inline-block border-y border-[#dcc48a]/60 px-4 py-2 text-[0.66rem] tracking-[0.34em] uppercase [&:lang(my)]:tracking-normal" style={jost}>
            {s("tapRenewal", locale)}
          </span>
        </span>
      </button>
    </div>
  );
}

/* ── Pressed Scrapbook ──────────────────────────────────────── */

/** A strip of masking tape with torn ends. */
function Tape({ style }: { style: React.CSSProperties }) {
  return (
    <span
      aria-hidden
      className="absolute block h-9 w-32 sm:h-10 sm:w-40"
      style={{
        background: "linear-gradient(180deg,rgba(242,232,206,.92),rgba(230,217,186,.9))",
        boxShadow: "0 2px 6px rgba(80,60,30,.18)",
        clipPath: "polygon(0 8%,4% 0,9% 10%,14% 2%,86% 0,91% 9%,96% 1%,100% 10%,100% 92%,95% 100%,90% 91%,85% 99%,14% 100%,9% 90%,4% 99%,0 90%)",
        transition: "transform .7s cubic-bezier(.5,0,.3,1), opacity .5s ease",
        ...style,
      }}
    />
  );
}

/** A kraft envelope sealed with masking tape; a tap peels the tape, the flap lifts and a card slides out. */
function ScrapbookFace({ opening, onOpen, locale, names, dateLabel, place, guestLabel }: FaceProps & { guestLabel: string }) {
  const script = { fontFamily: "var(--font-scrap-script), cursive" } as const;
  const type = { fontFamily: "var(--font-scrap-type), monospace" } as const;
  return (
    <div
      className="relative grid h-full w-full place-items-center overflow-hidden px-5 text-[#a53a22]"
      style={{ background: "radial-gradient(ellipse at 50% 40%, #fbf8f3, #efe7da 75%)" }}
    >
      <div aria-hidden className="absolute inset-0 opacity-[.12] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="relative flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#a53a22]"
      >
        <span className="block text-[clamp(2.6rem,11vw,4.4rem)] leading-[1.05]" style={{ ...script, opacity: opening ? 0 : 1, transition: "opacity .5s" }}>
          {names?.one} &amp; {names?.two}
        </span>
        <span className="mt-1 block text-[0.78rem] text-[#4a4640]" style={{ ...type, opacity: opening ? 0 : 1, transition: "opacity .5s" }}>
          {dateLabel}
          {place ? ` · ${place}` : ""}
        </span>

        {/* The envelope */}
        <span className="relative mt-8 block aspect-[1.45] w-[min(84vw,380px)]" style={{ perspective: "1200px" }}>
          {/* Card inside, slides up when opened */}
          <span
            aria-hidden
            className="absolute inset-x-[7%] top-[6%] bottom-[8%] grid place-items-center bg-[#fbf8f3] shadow-[0_4px_10px_rgba(80,60,30,.15)]"
            style={{ transform: opening ? "translateY(-62%)" : "none", transition: "transform .9s cubic-bezier(.4,0,.2,1) .75s" }}
          >
            <span className="text-[2rem] text-[#a53a22]" style={script}>
              {names?.one?.[0]} &amp; {names?.two?.[0]}
            </span>
          </span>
          {/* Envelope body (front pocket) */}
          <span
            aria-hidden
            className="absolute inset-0 block rounded-[3px]"
            style={{
              background: "linear-gradient(160deg,#dcc09a,#cfae85 60%,#c39f74)",
              clipPath: "polygon(0 0,50% 52%,100% 0,100% 100%,0 100%)",
              boxShadow: "0 18px 30px -18px rgba(80,55,25,.6)",
            }}
          />
          {/* Guest's name on the front */}
          <span className="absolute inset-x-0 bottom-[12%] block text-center" style={{ opacity: opening ? 0 : 1, transition: "opacity .4s" }}>
            <span className="block text-[1.9rem] leading-tight text-[#7e2a17]" style={script}>
              {guestLabel}
            </span>
          </span>
          {/* Flap: folds up and back once the tape is off */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 block h-[58%]"
            style={{
              background: "linear-gradient(180deg,#a87d50,#bb9163 70%,#c49b6c)",
              filter: "drop-shadow(0 3px 2px rgba(80,55,25,.35))",
              clipPath: "polygon(0 0,100% 0,50% 100%)",
              transformOrigin: "top center",
              transform: opening ? "rotateX(180deg)" : "none",
              transition: "transform .7s cubic-bezier(.5,0,.3,1) .4s",
              zIndex: opening ? 0 : 2,
            }}
          />
          {/* Masking tape over the flap's point */}
          <Tape style={{ left: "50%", top: "42%", zIndex: 3, transform: opening ? "translate(-30%,-140%) rotate(-38deg)" : "translate(-50%,-50%) rotate(-12deg)", opacity: opening ? 0 : 1 }} />
          <Tape style={{ left: "50%", top: "47%", zIndex: 3, transform: opening ? "translate(-70%,-150%) rotate(30deg)" : "translate(-50%,-50%) rotate(9deg)", opacity: opening ? 0 : 1, transitionDelay: ".12s" }} />
        </span>

        <span className="mt-7 block text-[0.72rem] tracking-[0.22em] uppercase [&:lang(my)]:tracking-normal" style={{ ...type, opacity: opening ? 0 : 1, transition: "opacity .4s" }}>
          {s("tapScrapbook", locale)}
        </span>
      </button>
    </div>
  );
}

/* ── Love Letters ───────────────────────────────────────────── */

/** A folded love letter held shut by a strip of red striped washi tape; a tap pulls the tape off and the letter opens. */
function LettersFace({ opening, onOpen, locale, names, dateLabel }: Omit<FaceProps, "place">) {
  const display = { fontFamily: "var(--font-letters-display), Impact, sans-serif" } as const;
  const script = { fontFamily: "var(--font-ribbon-names), cursive" } as const;
  const type = { fontFamily: "var(--font-letters-type), monospace" } as const;
  const fade = { opacity: opening ? 0 : 1, transition: "opacity .45s" };
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#e7dbc6] px-5 text-[#2e2a26]">
      <div aria-hidden className="absolute inset-0 opacity-[.14] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={s("enter", locale)}
        className="relative flex w-full max-w-md flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#b23a1e]"
      >
        <span className="block bg-[#c9ad89] px-3 py-1 text-[0.85rem] tracking-[0.1em] uppercase [&:lang(my)]:tracking-normal [&:lang(my)]:normal-case" style={{ ...type, ...fade }}>
          {s("lettersSaveDate", locale)}
        </span>

        {/* The folded letter */}
        <span className="relative mt-7 block aspect-[1.4] w-[min(84vw,360px)]" style={{ perspective: "1100px" }}>
          {/* Inside of the letter, revealed as the top half folds back */}
          <span aria-hidden className="absolute inset-0 grid place-items-center bg-[#f4ede0] shadow-[0_18px_30px_-18px_rgba(60,40,20,.6)]">
            <span className="text-[2.6rem] leading-none text-[#b23a1e]" style={display}>
              {names?.one?.[0]}&amp;{names?.two?.[0]}
            </span>
          </span>
          {/* Top half of the fold, with faint handwriting lines */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 block h-1/2"
            style={{
              background: "repeating-linear-gradient(180deg,#efe6d6 0 17px,rgba(120,100,80,.25) 17px 18px),#efe6d6",
              transformOrigin: "bottom center",
              transform: opening ? "rotateX(-178deg)" : "none",
              transition: "transform .8s cubic-bezier(.5,0,.3,1) .45s",
              boxShadow: "0 1px 0 rgba(60,40,20,.15)",
              zIndex: 2,
            }}
          />
          <span aria-hidden className="absolute inset-x-0 bottom-0 block h-1/2" style={{ background: "repeating-linear-gradient(180deg,#f1e9da 0 17px,rgba(120,100,80,.22) 17px 18px),#f1e9da", zIndex: 1 }} />
          {/* The guest-facing names on the closed letter */}
          <span className="absolute inset-x-0 top-[5%] z-[3] block px-4" style={fade}>
            <span className="block text-[clamp(2.1rem,10vw,3rem)] leading-[0.95] text-[#b23a1e] uppercase [&:lang(my)]:normal-case" style={display}>
              {names?.one} &amp; {names?.two}
            </span>
            <span className="-mt-1 block text-[2.4rem] leading-none" style={script}>
              {s("lettersForever", locale)}
            </span>
          </span>
          {/* Red striped washi tape across the fold */}
          <span
            aria-hidden
            className="absolute top-1/2 left-[-8%] z-[4] block h-7 w-[116%]"
            style={{
              background: "repeating-linear-gradient(-45deg,#b23a1e 0 7px,#c9573a 7px 9px)",
              clipPath: "polygon(1% 10%,3% 0,97% 4%,100% 0,99% 90%,100% 100%,2% 96%,0 100%)",
              boxShadow: "0 2px 5px rgba(60,30,20,.25)",
              transform: opening ? "translate(115%,-50%) rotate(8deg)" : "translateY(-50%) rotate(-3deg)",
              opacity: opening ? 0 : 1,
              transition: "transform .6s cubic-bezier(.6,0,.4,1), opacity .4s ease .3s",
            }}
          />
        </span>

        <span className="mt-7 block text-[0.85rem] tracking-[0.08em] uppercase [&:lang(my)]:normal-case [&:lang(my)]:tracking-normal" style={{ ...type, ...fade }}>
          {dateLabel}
        </span>
        <span className="mt-4 block text-[0.72rem] tracking-[0.22em] text-[#b23a1e] uppercase [&:lang(my)]:tracking-normal" style={{ ...type, ...fade }}>
          {s("tapLetters", locale)}
        </span>
      </button>
    </div>
  );
}

/* ── Shwe-Zawa Lacquer ──────────────────────────────────────── */

function ShweZawaFace({ opening, onOpen, locale, names, dateLabel, place }: FaceProps) {
  const handleOpen = () => {
    dispatchShweZawaBurst(undefined, undefined, 42);
    onOpen();
  };

  return (
    <div
      className="sz-cover flex h-full w-full items-center justify-center p-2.5"
      style={{
        transform: opening ? "translateY(-102%)" : "translateY(0)",
        opacity: opening ? 0 : 1,
        transition: "transform 1.15s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.05s ease",
      }}
    >
      <KanoteCard
        theme="crimson"
        cornerSize="large"
        edgeFlourish
        className="sz-cover-frame flex h-full max-h-[860px] w-full max-w-[780px] flex-col items-center justify-center overflow-x-hidden overflow-y-auto rounded-[22px] px-5 py-10 sm:px-12 sm:py-12"
      >
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-md flex-col items-center justify-center py-5 text-center">
          <RoyalCrestSvg className="sz-arch-glow mb-1.5 w-52 sm:w-64" />

          <p className="sz-font-royal text-xs font-semibold tracking-wider text-[#FFF7CC] sm:text-sm md:text-base">
            {s("shweZawaAuspicious", locale)}
          </p>
          <p className="mt-0.5 mb-4 text-[11px] tracking-widest text-[#EBC15A] sm:text-xs">
            {s("shweZawaSubtitle", locale)}
          </p>

          <div className="sz-cover-cartouche">
            <MoatOoCartoucheSvg />
            <div className="relative z-10 space-y-1.5">
              <p className="sz-font-royal sz-gold-foil text-2xl leading-snug font-bold sm:text-[1.95rem]">
                {names?.one}
              </p>
              <div className="flex items-center justify-center gap-2.5 py-2.5">
                <span className="h-[1px] w-10 bg-gradient-to-r from-transparent via-[#EBC15A] to-[#FFF7CC]" />
                <span className="sz-font-royal inline-flex items-center justify-center rounded-full border border-[#EBC15A]/90 bg-[#2A050B] px-3.5 py-0.5 text-xs text-[#FFF7CC] shadow-md sm:text-sm">
                  {s("and", locale)}
                </span>
                <span className="h-[1px] w-10 bg-gradient-to-l from-transparent via-[#EBC15A] to-[#FFF7CC]" />
              </div>
              <p className="sz-font-royal sz-gold-foil text-2xl leading-snug font-bold sm:text-[1.95rem]">
                {names?.two}
              </p>
            </div>
          </div>

          {dateLabel && (
            <p className="sz-font-royal mb-1.5 px-2 text-xs leading-relaxed text-[#FDF7EB] sm:text-sm">
              {dateLabel}
            </p>
          )}
          {place && (
            <p className="mb-5 px-2 text-[11px] text-[#EBC15A] sm:text-xs">
              {place}
            </p>
          )}

          <button
            type="button"
            onClick={handleOpen}
            disabled={opening}
            className="sz-btn-gold sz-font-royal inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide sm:px-10 sm:text-base"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5C13.8 6 14.4 9.5 12 13.5C9.6 9.5 10.2 6 12 2.5ZM12 14C15.5 11.4 18 8.6 18.8 5.8C16.4 7.4 14.2 9.6 12 14ZM12 14C8.5 11.4 6 8.6 5.2 5.8C7.6 7.4 9.8 9.6 12 14ZM4 16C7 18.2 17 18.2 20 16C17 20.4 7 20.4 4 16Z" />
            </svg>
            <span>{s("tapShweZawa", locale)}</span>
          </button>
        </div>
      </KanoteCard>
    </div>
  );
}

