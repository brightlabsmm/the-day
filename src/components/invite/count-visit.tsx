"use client";

import { useEffect } from "react";

/**
 * Counts the visit toward the invitation's visitor limit on the guest's first tap, scroll or key
 * press (link-preview bots never do any of those), once per browser session.
 */
export function CountVisit({ slug, token, action }: { slug: string; token: string | null; action: (slug: string, token: string | null) => Promise<void> }) {
  useEffect(() => {
    const key = `td-visit:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {}
    const events = ["pointerdown", "scroll", "keydown"] as const;
    const fire = () => {
      events.forEach((e) => window.removeEventListener(e, fire));
      try {
        sessionStorage.setItem(key, "1");
      } catch {}
      void action(slug, token);
    };
    events.forEach((e) => window.addEventListener(e, fire, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, fire));
  }, [slug, token, action]);
  return null;
}
