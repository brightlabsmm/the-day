import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Dancing_Script, Gaegu, Cutive, DM_Mono, Great_Vibes, Jost, Mea_Culpa, League_Gothic, Libre_Caslon_Text, Mr_Dafoe, Noto_Serif_Myanmar, Pacifico, Padauk, Playfair_Display, Sacramento, Special_Elite, Yellowtail } from "next/font/google";
import "./globals.css";
// The scroll-reveal entrances used by the landing page. Every design's own CSS (templates.css) loads only on invitations.
import "./reveal.css";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

// Only Cormorant, Noto Serif Myanmar and Jost are preloaded: every page uses them, and invitations open in
// Burmese by default. Every other font is used by one or two designs, so it has `preload: false` and the
// browser fetches it only on a page whose text uses it. Keep new template fonts that way.
// Burmese glyphs only load on pages that actually render Burmese text.
const notoMyanmar = Noto_Serif_Myanmar({
  variable: "--font-noto-myanmar",
  subsets: ["myanmar"],
  weight: ["400", "500", "700"],
  display: "swap",
});

// Used only by the Editorial / Scratch / Envelope templates.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});
const greatVibes = Great_Vibes({ variable: "--font-script", subsets: ["latin"], weight: "400", display: "swap", preload: false });

const pacifico = Pacifico({ variable: "--font-brush", subsets: ["latin"], weight: "400", display: "swap", preload: false });

const dmMono = DM_Mono({ variable: "--font-mono-label", subsets: ["latin"], weight: ["400", "500"], display: "swap", preload: false });

// Used only by the Blue Ribbon template: a brush script for names, a lighter script for headings, a sturdy serif for text.
const mrDafoe = Mr_Dafoe({ variable: "--font-ribbon-names", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const yellowtail = Yellowtail({ variable: "--font-ribbon-script", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const caslon = Libre_Caslon_Text({ variable: "--font-ribbon-serif", subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });

// Used only by the Pressed Scrapbook template: flowing handwriting and a typewriter for everything else.
const rainbow = Sacramento({ variable: "--font-scrap-script", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const elite = Special_Elite({ variable: "--font-scrap-type", subsets: ["latin"], weight: "400", display: "swap", preload: false });

// Used only by the Love Letters template: tall, narrow capitals for the names and headings, and a clean typewriter.
const leagueGothic = League_Gothic({ variable: "--font-letters-display", subsets: ["latin"], display: "swap", preload: false });
const cutive = Cutive({ variable: "--font-letters-type", subsets: ["latin"], weight: "400", display: "swap", preload: false });

// Used only by the Watercolour Bloom birthday design, chosen to match its card: a brush script for the
// name, a fine tall script for "1st Birthday", and a rounded handwriting for everything else.
const dancing = Dancing_Script({ variable: "--font-bloom-name", subsets: ["latin"], weight: "600", display: "swap", preload: false });
const meaCulpa = Mea_Culpa({ variable: "--font-bloom-script", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const gaegu = Gaegu({ variable: "--font-bloom-hand", subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });

// Used only by the Shwe-Zawa template: Padauk for Myanmar body copy and Cinzel for English accents.
const padauk = Padauk({ variable: "--font-padauk", subsets: ["myanmar"], weight: ["400", "700"], display: "swap", preload: false });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "600", "700"], display: "swap", preload: false });

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Day · Digital invitations for every celebration",
    template: "%s · The Day",
  },
  description: "Animated digital invitations for weddings, birthdays and every celebration, in Burmese, English and more, with RSVP, countdown, photos and guest wishes in one link.",
  applicationName: "The Day",
  openGraph: { siteName: "The Day", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#ede0ca",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="my"
      // Browser extensions add attributes to <html> and <body> before React loads; ignore those differences.
      suppressHydrationWarning
      className={`${cormorant.variable} ${notoMyanmar.variable} ${jost.variable} ${playfair.variable} ${greatVibes.variable} ${pacifico.variable} ${dmMono.variable} ${mrDafoe.variable} ${yellowtail.variable} ${caslon.variable} ${rainbow.variable} ${elite.variable} ${leagueGothic.variable} ${cutive.variable} ${dancing.variable} ${meaCulpa.variable} ${gaegu.variable} ${padauk.variable} ${cinzel.variable} h-full`}
    >
      <body className="min-h-full" suppressHydrationWarning>
        {children}
        {/* Vercel Web Analytics: page views and visitors, no cookies. Only sends data on Vercel deployments. */}
        <Analytics />
      </body>
    </html>
  );
}
