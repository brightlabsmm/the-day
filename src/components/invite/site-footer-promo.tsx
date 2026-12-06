import type { Locale } from "@/lib/i18n/numerals";
import { s } from "@/lib/i18n/strings";
import { FACEBOOK_URL } from "@/components/site-chrome";

/**
 * A small, quiet line at the very end of every invitation (every design):
 * a couple's own thanks and names come first, this comes after, set off by
 * a hairline so it never reads as part of their wording. Links out to
 * Bright Labs' Facebook Page, the only place this invitation is sold from.
 */
export function SiteFooterPromo({ locale }: { locale: Locale }) {
  return (
    <div lang={locale} className="mx-auto mt-10 max-w-xs border-t border-ink-soft/25 px-6 pt-8 text-center">
      <p className="text-[0.92rem] text-ink-soft italic">{s("siteFooterPromo", locale)}</p>
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="tpl-btn mt-5">
        {s("siteFooterCta", locale)}
        <span className="sr-only"> {s("opensNewTab", locale)}</span>
      </a>
    </div>
  );
}
