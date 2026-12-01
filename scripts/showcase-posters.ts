/**
 * Takes a picture of every design's opening screen, as it looks in the showcase's phone frame,
 * in English and Burmese. /showcase shows the picture at once and fades the live preview in over it
 * when it has loaded, so visitors never see a loading screen.
 *
 *   pnpm build && pnpm start          (or point at any deployment)
 *   pnpm showcase:posters [base-url]  default http://localhost:3000
 *
 * Run it again after changing a design's opening screen or its showcase content. Pictures are saved
 * to public/showcase/posters/<key>-<lang>.webp. It only opens pages; it never submits anything.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "@playwright/test";
import { TEMPLATES } from "../src/lib/templates";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "public", "showcase", "posters");
/** The phone screen a showcase preview pretends to be (DEVICES.phone in the gallery). */
const PHONE = { width: 390, height: 800 };
/** Wide enough for the card on a sharp phone or laptop screen (the card is at most 300 px wide). */
const WIDTH = 600;
/** Long enough for each opening screen's entrance to finish. */
const SETTLE_MS = 2500;

const designs = [
  ...TEMPLATES.map((t) => ({ key: t.key, url: `/w/showcase-${t.key}` })),
  { key: "lotus-sanctuary", url: "/g/lotus-sanctuary" },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2 });
  let saved = 0;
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
        const file = path.join(OUT, `${key}-${lang}.webp`);
        await sharp(png).resize({ width: WIDTH }).webp({ quality: 78 }).toFile(file);
        saved++;
        console.log(`saved ${key}-${lang}.webp`);
      } catch (e) {
        console.warn(`skipped ${key} (${lang}): ${(e as Error).message}`);
      } finally {
        await page.close();
      }
    }
  }
  await browser.close();
  console.log(`${saved} pictures in ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
