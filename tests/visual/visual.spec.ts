import { expect, test, type Page } from "@playwright/test";

/**
 * Every showcase design (/w/showcase-<key>) in both languages, before and after opening, plus the public pages.
 * Add a design's key here when its showcase is seeded.
 */
const DESIGNS = [
  "classic", "editorial", "envelope", "theatre", "record", "wildflower", "shutters", "silk", "midnight", "lantern", "polaroid",
  "botanical", "artdeco", "sunrise", "spotlight", "garden", "ribbon", "renewal", "scrapbook", "letters", "bloom", "scratch",
] as const;

const PAGES = ["/", "/showcase", "/pricing"] as const;
const LANGS = ["my", "en"] as const;

/** One fixed moment, so countdowns and "days to go" read the same on every run. */
const NOW = new Date("2026-12-01T10:00:00+06:30").getTime();

const PRODUCTION = "https://the-day.brightlabsmm.com";

/**
 * Same clock and same "random" numbers on every run (petals, sparkles, shuffles).
 * Away from production, optimized images (/_next/image) come from production's optimizer: a local server
 * encodes them with sharp, which shifts a few pixel colours even though the page is the same.
 */
async function freeze(page: Page, baseURL: string | undefined) {
  if (baseURL && !baseURL.startsWith(PRODUCTION)) {
    await page.route(/\/_next\/image\?/, async (route) => {
      const { pathname, search } = new URL(route.request().url());
      await route.fulfill({ response: await route.fetch({ url: `${PRODUCTION}${pathname}${search}` }) });
    });
  }
  await page.clock.setFixedTime(NOW);
  await page.addInitScript(() => {
    let seed = 20261201;
    Math.random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  });
}

/** Scroll to the bottom and back so lazy images load and on-scroll reveals have run, then wait for the network. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  // A full-page screenshot shows images the scroll may have skipped past, so load every one (looks the same once loaded).
  await page.evaluate(() => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((i) => (i.loading = "eager")));
  // Pages with live previews (iframes) never go fully quiet, so wait at most 15 s.
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.race([
      Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => ((i.onload = r), (i.onerror = r))))),
      new Promise((r) => setTimeout(r, 15_000)),
    ]),
  );
  await page.waitForTimeout(500);
}

/** Opens the design's cover the way a guest would, using its Skip or Open button. Returns false when there is none. */
async function open(page: Page) {
  const names = [/^(Skip|ကျော်ရန်)/, /Open invitation|ဖိတ်စာကို ဖွင့်ရန်/i, /^Tap|နှိပ်ပါ/];
  for (const name of names) {
    const button = page.getByRole("button", { name }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click();
      await page.waitForTimeout(800);
      return true;
    }
  }
  return false;
}

/**
 * Moving canvases and embedded media are hidden from the comparison; everything else must match exactly.
 * Pressed Scrapbook's swaying flowers (.sb-sway) are hidden too: on a phone their edges render a little
 * differently from run to run, even in production with nothing changed.
 */
const masks = (page: Page) => [page.locator("canvas"), page.locator("video"), page.locator("iframe"), page.locator(".sb-sway")];

for (const key of DESIGNS) {
  for (const lang of LANGS) {
    test(`design ${key} ${lang}`, async ({ page, baseURL }) => {
      await freeze(page, baseURL);
      await page.goto(`/w/showcase-${key}?lang=${lang}`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot(`${key}-${lang}-cover.png`, { mask: masks(page) });

      if (await open(page)) await page.waitForTimeout(400);
      await settle(page);
      await expect(page).toHaveScreenshot(`${key}-${lang}-page.png`, { fullPage: true, mask: masks(page) });
    });
  }
}

for (const path of PAGES) {
  test(`page ${path}`, async ({ page, baseURL }) => {
    await freeze(page, baseURL);
    await page.goto(path, { waitUntil: "load" });
    await settle(page);
    const name = path === "/" ? "home" : path.slice(1);
    // Showcase previews are live pages, paused while off screen: mask each whole rounded preview frame,
    // so the comparison covers everything around them whether or not a preview is rendering.
    const previews = path === "/showcase" ? [page.locator("main ul > li > div.w-full")] : [];
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, mask: [...masks(page), ...previews] });
  });
}
