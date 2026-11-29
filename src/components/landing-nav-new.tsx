"use client";

import { useEffect, useState } from "react";

const ITEMS = [
  { id: "designs", label: "Designs" },
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

/**
 * The new landing page's header (/new), kept apart from the current homepage's LandingNav.
 * Fixed brand header: script logo, the four sections (the one in view is marked) and a Messenger
 * button. On phones the links fold into a menu button so each one gets a full-size tap area.
 */
export function LandingNavNew({ contactUrl }: { contactUrl: string }) {
  // Nothing is marked while the hero is in view; a link lights up once its section reaches the middle of the screen.
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const els = ITEMS.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const hero = document.querySelector<HTMLElement>(".lx-hero");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target === hero ? "" : e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    [hero, ...els].forEach((el) => el && io.observe(el));
    const onScroll = () => setSolid(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close the phone menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="lx-nav" data-solid={solid || open}>
      <div className="lx-nav-in">
        <a href="#top" className="flex items-baseline gap-3" aria-label="The Day, back to top">
          <span className="script text-[2rem] leading-none text-[#3b3632] sm:text-[2.3rem]">The Day</span>
          <span className="caps2 hidden text-[0.66rem] text-[#5c524b] lg:inline">Digital Invitations</span>
        </a>

        <nav className="lx-links" aria-label="Main">
          {ITEMS.map((i) => (
            <a key={i.id} href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
              {i.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="gbtn lx-nav-cta">
            Message us
          </a>
          <button type="button" className="lx-burger" aria-expanded={open} aria-controls="lx-menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <nav id="lx-menu" className="lx-menu" data-open={open} aria-label="Menu" hidden={!open}>
        {ITEMS.map((i) => (
          <a key={i.id} href={`#${i.id}`} onClick={() => setOpen(false)}>
            {i.label}
          </a>
        ))}
        <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="gbtn mt-2" onClick={() => setOpen(false)}>
          Message us on Messenger
        </a>
      </nav>
    </header>
  );
}
