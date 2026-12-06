/**
 * Takes a picture of every design's opening screen, as it looks in the showcase's phone and tablet
 * frames, in English and Burmese. /showcase shows the picture at once and fades the live preview in
 * over it when it has loaded, so visitors never see a loading screen.
 *
 *   pnpm build && pnpm start          (or point at any deployment)
 *   pnpm showcase:posters [base-url]  default http://localhost:3000
 *   pnpm showcase:posters http://localhost:3000 shwezawa   only these designs
 *
 * Run it again after changing a design's opening screen or its showcase content. Pictures are saved
 * to public/showcase/posters/<device>/<key>-<lang>.webp. It only opens pages; it never submits anything.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "@playwright/test";
import { TEMPLATES } from "../src/lib/templates";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "public", "showcase", "posters");
/**
 * The screens showcase previews pretend to be (DEVICES in the gallery), and how wide to save each
 * picture: twice the widest card (phone 300 px, tablet 440 px), so it stays sharp on a sharp screen.
 */
const DEVICES = {
  phone: { viewport: { width: 390, height: 800 }, width: 600 },
  tablet: { viewport: { width: 820, height: 1100 }, width: 880 },
} as const;
/** Long enough for each opening screen's entrance to finish. */
const SETTLE_MS = 2500;

const ONLY = process.argv.slice(3);
const designs = [
  ...TEMPLATES.map((t) => ({ key: t.key, url: `/w/showcase-${t.key}` })),
  { key: "lotus-sanctuary", url: "/g/lotus-sanctuary" },
].filter((d) => !ONLY.length || ONLY.includes(d.key));

async function main() {
  const browser = await chromium.launch();
  let saved = 0;
  for (const [device, { viewport, width }] of Object.entries(DEVICES)) {
    const dir = path.join(OUT, device);
    await mkdir(dir, { recursive: true });
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
    for (const { key, url } of designs) {
      for (const lang of ["en", "my"] as const) {
        const page = await context.newPage();
        try {
          const res = await page.goto(`${BASE}${url}?lang=${lang}&preview=1`, { waitUntil: "load" });
          if (!res?.ok()) throw new Error(`HTTP ${res?.status()}`);
          // The invitation route streams, so a missing showcase still answers 200 with its not-found page.
          if (await page.getByText("This invitation could not be found").count()) throw new Error("no showcase invitation for this design here");
          await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(SETTLE_MS);
          const png = await page.screenshot();
          await sharp(png).resize({ width }).webp({ quality: 78 }).toFile(path.join(dir, `${key}-${lang}.webp`));
          saved++;
          console.log(`saved ${device}/${key}-${lang}.webp`);
        } catch (e) {
          console.warn(`skipped ${device}/${key} (${lang}): ${(e as Error).message}`);
        } finally {
          await page.close();
        }
      }
    }
    await context.close();
  }
  await browser.close();
  console.log(`${saved} pictures in ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
