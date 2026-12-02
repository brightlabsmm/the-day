"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toMyanmarDigits, type Locale } from "@/lib/i18n/numerals";
import { s } from "@/lib/i18n/strings";
import { GATE_OPENED_EVENT } from "@/components/invite/music-player";
import { ConchDividerSvg, KanoteCard } from "./shwezawa-ornaments";

export const SHWEZAWA_BURST_EVENT = "shwezawa:burst";

export function dispatchShweZawaBurst(x?: number, y?: number, count = 40) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SHWEZAWA_BURST_EVENT, { detail: { x, y, count } }));
}

const SAUNG_SCALE = [
  261.63, 329.63, 392.0, 440.0,
  523.25, 440.0, 392.0, 329.63,
  293.66, 392.0, 440.0, 587.33,
  523.25, 440.0, 329.63, 261.63,
];

function getAudioContext(ref: React.MutableRefObject<AudioContext | null>) {
  if (!ref.current) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) ref.current = new Ctx();
  }
  if (ref.current && ref.current.state === "suspended") {
    void ref.current.resume();
  }
  return ref.current;
}

function pluckSaungNote(ctx: AudioContext | null, freq: number, volume = 0.075) {
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1850, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 2.3);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.6);
    osc2.stop(now + 2.6);
  } catch {
    // Ignore audio restrictions
  }
}

/** Ambient floating 24K gold dust and jasmine petals canvas. */
export function ShweZawaCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    type Particle = {
      x: number; y: number; size: number; vy: number; vx: number;
      sway: number; swaySpeed: number; rot: number; rotSpeed: number;
      alpha: number; shimmer: number; isJasmine: boolean;
    };
    type Burst = {
      x: number; y: number; vx: number; vy: number; size: number;
      rot: number; rotSpeed: number; life: number; decay: number; isJasmine: boolean;
    };

    let cw = 0;
    let ch = 0;
    let particles: Particle[] = [];
    const bursts: Burst[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = cw < 640 ? 26 : 44;
      particles = Array.from({ length: count }, (_, i) => {
        const isJasmine = i % 3 === 0;
        return {
          x: Math.random() * cw,
          y: Math.random() * ch,
          size: isJasmine ? 3.5 + Math.random() * 3.8 : 1.5 + Math.random() * 2.2,
          vy: 0.24 + Math.random() * 0.48,
          vx: (Math.random() - 0.5) * 0.3,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.009 + Math.random() * 0.014,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.018,
          alpha: 0.28 + Math.random() * 0.5,
          shimmer: Math.random() * Math.PI * 2,
          isJasmine,
        };
      });
    };

    const onBurst = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number; count?: number }>).detail ?? {};
      const ox = detail.x ?? cw / 2;
      const oy = detail.y ?? ch * 0.6;
      const count = detail.count ?? 36;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 4.2;
        bursts.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 3 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          life: 1.0,
          decay: 0.012 + Math.random() * 0.012,
          isJasmine: i % 2 === 0,
        });
      }
    };

    const drawPetal = (size: number, fill: string, stroke: string, lw: number) => {
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.85, 0, 0, size);
      ctx.quadraticCurveTo(-size * 0.85, 0, 0, -size);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    };

    const tick = () => {
      ctx.clearRect(0, 0, cw, ch);
      for (const p of particles) {
        p.y += p.vy;
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.32;
        p.rot += p.rotSpeed;
        p.shimmer += 0.032;
        if (p.y > ch + 16) {
          p.y = -16;
          p.x = Math.random() * cw;
        }
        if (p.x < -16) p.x = cw + 16;
        if (p.x > cw + 16) p.x = -16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.shimmer));
        if (p.isJasmine) {
          drawPetal(p.size, "#FDF7E7", "#F2C94C", 0.6);
        } else {
          ctx.fillStyle = "#F2C94C";
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.85);
        }
        ctx.restore();
      }

      for (let j = bursts.length - 1; j >= 0; j--) {
        const b = bursts[j];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.055;
        b.rot += b.rotSpeed;
        b.life -= b.decay;
        if (b.life <= 0) {
          bursts.splice(j, 1);
          continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = b.life;
        if (b.isJasmine) {
          drawPetal(b.size, "#FDF7E7", "#F2C94C", 0.8);
        } else {
          ctx.fillStyle = "#FFF0A6";
          ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener(SHWEZAWA_BURST_EVENT, onBurst);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener(SHWEZAWA_BURST_EVENT, onBurst);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}

/** Floating Burmese Saung-Gauk harp synthesizer toggle. */
export function SaungPlayer({ locale }: { locale: Locale }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const noteIdxRef = useRef(0);

  const stop = useCallback(() => {
    setPlaying(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    const ctx = getAudioContext(audioRef);
    if (!ctx) return;
    setPlaying(true);
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    pluckSaungNote(ctx, SAUNG_SCALE[noteIdxRef.current % SAUNG_SCALE.length]);
    noteIdxRef.current += 1;
    timerRef.current = window.setInterval(() => {
      pluckSaungNote(audioRef.current, SAUNG_SCALE[noteIdxRef.current % SAUNG_SCALE.length]);
      noteIdxRef.current += 1;
    }, 1350);
  }, []);

  useEffect(() => {
    const onGateOpen = () => start();
    window.addEventListener(GATE_OPENED_EVENT, onGateOpen);
    return () => {
      window.removeEventListener(GATE_OPENED_EVENT, onGateOpen);
      stop();
    };
  }, [start, stop]);

  const label = s(playing ? "shweZawaHarpOn" : "shweZawaHarpOff", locale);

  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : start())}
      aria-label={label}
      className="fixed right-4 bottom-4 z-50 flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#D4A017] bg-[#220307]/95 px-3.5 py-2.5 text-[#FFF0A6] shadow-[0_8px_24px_rgba(0,0,0,0.82)] backdrop-blur-md transition-all hover:bg-[#3A060D]"
    >
      <span className={`flex h-3.5 w-3.5 items-end justify-center gap-0.5 ${playing ? "sz-audio-playing" : ""}`} aria-hidden="true">
        <span className="sz-bar-1 h-1.5 w-0.5 rounded-full bg-[#F2C94C]" />
        <span className="sz-bar-2 h-2.5 w-0.5 rounded-full bg-[#FFF0A6]" />
        <span className="sz-bar-3 h-1.5 w-0.5 rounded-full bg-[#F2C94C]" />
      </span>
      <span className="text-[11px] font-bold whitespace-nowrap sm:text-xs">{label}</span>
    </button>
  );
}

type PetalBurst = { id: number; symbol: string; color: string; tx: string; ty: string; rot: string };

/** Interactive Beik-Theik (ဘိသိက်သွန်း) blessing plaque with water ripple FX. */
export function BeikTheikPlaque({
  names,
  locale,
}: {
  names: { one: string; two: string };
  locale: Locale;
}) {
  const [count, setCount] = useState(108);
  const [ripples, setRipples] = useState<number[]>([]);
  const [petals, setPetals] = useState<PetalBurst[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const seqRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const my = locale === "my";

  const handlePour = (e: React.MouseEvent<HTMLButtonElement>) => {
    setCount((c) => c + 1);

    // Trigger 3 expanding golden water ripples
    [0, 190, 380].forEach((delay) => {
      window.setTimeout(() => {
        const id = ++seqRef.current;
        setRipples((prev) => [...prev, id]);
        window.setTimeout(() => setRipples((prev) => prev.filter((x) => x !== id)), 1700);
      }, delay);
    });

    // Floating petal burst inside plaque
    const symbols = ["❀", "✦", "✿", "✧", "❋"];
    const nextPetals: PetalBurst[] = Array.from({ length: 18 }, (_, j) => {
      const angle = (Math.PI * 2 * j) / 18 + (Math.random() - 0.5) * 0.25;
      const dist = 85 + Math.random() * 145;
      return {
        id: ++seqRef.current,
        symbol: symbols[j % symbols.length],
        color: j % 2 === 0 ? "#FFF0A6" : "#F2C94C",
        tx: `${Math.cos(angle) * dist}px`,
        ty: `${Math.sin(angle) * dist}px`,
        rot: `${(Math.random() - 0.5) * 260}deg`,
      };
    });
    setPetals((prev) => [...prev, ...nextPetals]);
    window.setTimeout(() => {
      const ids = new Set(nextPetals.map((p) => p.id));
      setPetals((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1700);

    // Canvas burst
    const rect = e.currentTarget.getBoundingClientRect();
    dispatchShweZawaBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);

    // Saung-Gauk arpeggio chord
    const ctx = getAudioContext(audioRef);
    [392.0, 440.0, 523.25, 659.25].forEach((freq, idx) => {
      window.setTimeout(() => pluckSaungNote(ctx, freq, 0.085), idx * 95);
    });

    setToast(
      my
        ? "မင်္ဂလာရေစင်သွန်း ဆုမွန်ကောင်းတောင်းပေးမှုအတွက် အထူးကျေးဇူးတင်ရှိပါသည်။"
        : "Thank you for pouring the auspicious Beik-Theik blessing water.",
    );
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  };

  return (
    <section id="beiktheik" aria-labelledby="beiktheik-heading" lang={locale}>
      {toast && (
        <div role="status" aria-live="polite" className="pointer-events-none fixed top-4 left-1/2 z-[100] w-[92%] max-w-md -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[#F2C94C] bg-[#220307]/98 px-5 py-3.5 shadow-[0_14px_38px_rgba(0,0,0,0.85)]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#FFF0A6] bg-[#D4A017]/25 text-[#FFF0A6]">
              ✦
            </div>
            <p className="text-sm leading-relaxed text-[#FDF7E7]">{toast}</p>
          </div>
        </div>
      )}

      <KanoteCard theme="crimson" cornerSize="large" edgeFlourish className="rounded-3xl px-5 py-12 text-center sm:px-12 sm:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {ripples.map((id) => (
            <div key={id} className="sz-ripple-ring" />
          ))}
          {petals.map((p) => (
            <span
              key={p.id}
              className="sz-blessing-petal text-lg sm:text-2xl"
              style={
                {
                  color: p.color,
                  "--tx": p.tx,
                  "--ty": p.ty,
                  "--rot": p.rot,
                } as React.CSSProperties
              }
            >
              {p.symbol}
            </span>
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-2xl">
          <ConchDividerSvg />

          <h2 id="beiktheik-heading" className="sz-font-royal mb-6 text-xl font-bold sz-gold-foil sm:text-3xl">
            {my ? "ဘိသိက်သွန်း မင်္ဂလာသြဘာစာ နှင့် လေးလုံးစပ်လင်္ကာ" : "Beik-Theik Royal Blessing & Classical Verse"}
          </h2>

          <div className="mb-7 rounded-2xl border border-[#D4A017]/80 bg-[#220307]/86 p-5 shadow-inner sm:p-8">
            <p className="sz-font-royal mb-3 text-xs tracking-widest text-[#F2C94C] sm:text-sm">
              {my ? "— ဇေယျတု သဗ္ဗမင်္ဂလံ ဘိသိက်သွန်းသြဘာစာ —" : "— Zeyatu Sabba Mangalam · Auspicious Consecration —"}
            </p>
            {my ? (
              <p className="sz-font-royal text-sm leading-[2.2] text-[#FDF7E7] sm:text-base md:text-[1.06rem]">
                “ဇေယျတု သဗ္ဗမင်္ဂလံ — အနန္တဂုဏ်ကျေးဇူးတော်အပေါင်းနှင့် ပြည့်စုံတော်မူသော{" "}
                <span className="font-bold text-[#FFF0A6]">ရတနာသုံးပါး</span> ၏ တန်ခိုးတေဇော် အာနုဘော်တော်ကြောင့်လည်းကောင်း၊{" "}
                <span className="font-bold text-[#FFF0A6]">စကြဝဠာ</span> တစ်ဝန်းလုံးရှိ သမ္မာဒေဝ နတ်ကောင်းနတ်မြတ်တို့၏ စောင့်ရှောက်မစမှုကြောင့်လည်းကောင်း —{" "}
                <span className="font-bold text-[#FFF0A6]">{names.one}</span> နှင့်{" "}
                <span className="font-bold text-[#FFF0A6]">{names.two}</span> တို့သည် ဤမင်္ဂလာအခါတော်မှစ၍{" "}
                <span className="font-bold text-[#F2C94C]">ရွှေလက်တွဲမြဲ</span> လျက် အန္တရာယ်ခပ်သိမ်း ကင်းငြိမ်းကာ
                စီးပွားလာဘ်လာဘ ရွှေမိုးငွေမိုး ဖြိုးဖြိုးရွာသွန်းပြီး{" "}
                <span className="font-bold text-[#FFF0A6]">အသက်ရာကျော်</span> ရှည်စွာ အိုအောင်မင်းအောင် ပေါင်းဖက်နိုင်ကြပါစေကြောင်း
                မင်္ဂလာရေစင် သွန်းလောင်း၍ သြဘာဆုမွန်ကောင်း တောင်းအပ်ပါသတည်း။”
              </p>
            ) : (
              <p className="text-sm leading-[2] text-[#FDF7E7] sm:text-base">
                “May the Triple Gem and all benevolent guardians of the universe watch over{" "}
                <span className="font-semibold text-[#FFF0A6]">{names.one}</span> and{" "}
                <span className="font-semibold text-[#FFF0A6]">{names.two}</span>. From this auspicious hour onward,
                may their golden union remain steadfast, free from all harm, blessed with abundance like showers of
                gold and silver, and graced with a hundred years of harmony together.”
              </p>
            )}
          </div>

          <div className="mb-8 rounded-2xl border-2 border-[#F2C94C]/80 bg-gradient-to-b from-[#540A14]/90 to-[#220307]/96 p-6 shadow-xl sm:p-8">
            <p className="sz-font-royal mb-4 text-xs tracking-widest text-[#F2C94C] sm:text-sm">
              {my ? "❀ လေးလုံးစပ် မင်္ဂလာလင်္ကာ ❀" : "❀ Classical Four-Syllable Burmese Verse ❀"}
            </p>
            {my ? (
              <div className="sz-font-royal space-y-1.5 text-sm leading-[2.28] text-[#FFF0A6] sm:text-base md:text-lg">
                <p>ရတနာမြတ်၊ သုံးပါးထွတ်ကို၊ ဦးညွတ်ပူဇော်၊ ဤအခါဝယ်။</p>
                <p>စကြဝဠာ၊ ကျက်သရေဖြာ၍၊ ရွှေကြာပွင့်လန်း၊ နန်းသိင်္ဂီသွင်။</p>
                <p>ကြင်ဖော်စုံညီ၊ ပါရမီဆက်၊ ရွှေလက်တွဲမြဲ၊ မကွဲမကွာ။</p>
                <p>မေတ္တာရေစင်၊ ဂင်္ဂါသွင်သို့၊ အစဉ်အေးမြ၊ ဘေးမခဘဲ။</p>
                <p>ရွှေမိုးငွေမိုး၊ ဖြိုးဖြိုးရွာသွန်း၊ စီးပွားထွန်းကာ၊ သက်ရာကျော်ရှည်။</p>
                <p className="font-bold text-[#F2C94C]">အိုအောင်မင်းအောင်၊ ပေါင်းဖက်ရစေ၊ တည်စေသော်ဝ်။</p>
              </div>
            ) : (
              <div className="space-y-1.5 text-sm leading-[2] text-[#FFF0A6] italic sm:text-base">
                <p>Bowing in reverence to the Supreme Triple Gem at this sacred hour,</p>
                <p>Like a golden lotus blooming in royal splendour across the cosmos,</p>
                <p>Two kindred spirits united in virtue, hand in golden hand, never to part,</p>
                <p>Cool and serene as sacred waters of loving-kindness, untouched by sorrow,</p>
                <p>Showering abundance of gold and silver through a hundred radiant years.</p>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handlePour}
              className="sz-btn-gold sz-font-royal inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold sm:text-base"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" opacity="0.25" />
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
              <span>{my ? "ရေစင်သွန်း ဆုမွန်ကောင်းတောင်းရန်" : "Pour Auspicious Blessing Water"}</span>
            </button>
            <p className="text-xs text-[#FDF7E7]/90 sm:text-sm">
              {my ? "မင်္ဂလာရေစင်သွန်း ဆုမွန်ကောင်းတောင်းပေးပြီးသူ" : "Auspicious blessings offered:"}{" "}
              <strong className="sz-font-royal mx-1 text-lg text-[#FFF0A6]">
                {my ? toMyanmarDigits(count) : count}
              </strong>
              {my ? " ဦး" : ""}
            </p>
          </div>
        </div>
      </KanoteCard>
    </section>
  );
}
