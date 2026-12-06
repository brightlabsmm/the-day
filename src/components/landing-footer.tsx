import Link from "next/link";
import { CurrentYear } from "@/components/current-year";
import { MESSENGER_URL } from "@/components/site-chrome";

/**
 * The landing page's footer. On other pages (`home={false}`) the logo and the section links lead
 * back to the home page. Needs landing.css and an `.lx` ancestor for its styles.
 */
export function LandingFooter({ home = true }: { home?: boolean }) {
  const section = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <footer className="lx-footer">
      <div className="lx-wrap lx-footer-in">
        <a href={home ? "#top" : "/"} className="flex items-baseline gap-2.5">
          <span className="script text-[1.9rem] leading-none text-[#3b3632]">The Day</span>
          <span className="caps2 text-[0.68rem] text-[#5c524b]">Digital Invitations</span>
        </a>
        <nav className="font-display" aria-label="Footer">
          <Link href="/showcase">Designs</Link>
          <a href={home ? "#pricing" : "/pricing"}>Pricing</a>
          <a href={section("faq")}>FAQ</a>
          <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer">
            Messenger
          </a>
        </nav>
        <p className="text-sm text-[#5c524b]">
          &copy; <CurrentYear /> The Day. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
