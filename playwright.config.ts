import { defineConfig, devices } from "@playwright/test";

/**
 * Visual regression: screenshots of every showcase design and the public pages, compared pixel by pixel
 * with the saved baseline in tests/visual/__screenshots__.
 *
 *   pnpm test:visual:baseline   take the baseline from production (the UI guests see today)
 *   pnpm test:visual            compare http://localhost:3000 (run `pnpm build && pnpm start` first)
 *   VISUAL_URL=https://… pnpm test:visual   compare any deployment, e.g. a Vercel preview
 *
 * Tests only open pages; they never submit RSVPs, wishes or any other form.
 *
 * The screenshots (~130 MB) are not committed. Take a fresh baseline from production before starting
 * work that must not change the UI, then compare after every step.
 */
const PRODUCTION = "https://the-day.brightlabsmm.com";
const updating = process.argv.some((a) => a === "--update-snapshots" || a === "-u" || a.startsWith("--update-snapshots="));
// The baseline always comes from production unless VISUAL_URL says otherwise; comparisons default to the local server.
// Set in the environment (not just here) because test workers load this file again without the CLI flags.
if (updating && !process.env.VISUAL_URL) process.env.VISUAL_URL = PRODUCTION;
const baseURL = process.env.VISUAL_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  timeout: 120_000,
  fullyParallel: true,
  // Two at a time: full-page screenshots of tall pages need a lot of memory.
  workers: 2,
  // A real change fails every attempt; a retry only absorbs the rare frame where a scroll-linked ornament
  // has not settled. Retried tests are listed as "flaky" in the report.
  retries: 2,
  reporter: [["list"], ["html", { open: "never", outputFolder: "tests/visual/report" }]],
  outputDir: "tests/visual/results",
  expect: {
    // Tall pages need a few tries to capture two identical frames in a row.
    timeout: 30_000,
    toHaveScreenshot: {
      // Any changed pixel fails. The small per-pixel colour tolerance only absorbs anti-aliasing noise.
      maxDiffPixels: 0,
      threshold: 0.1,
      animations: "disabled",
      caret: "hide",
      scale: "css",
    },
  },
  use: {
    baseURL,
    // Motion settles instantly, so every run captures the same frame.
    reducedMotion: "reduce",
    locale: "en-US",
    timezoneId: "Asia/Yangon",
    // Prices follow the visitor's country. Vercel sets this header from the visitor's IP in production;
    // a local server reads it as sent, so send a non-Myanmar country to see US dollars on both.
    extraHTTPHeaders: { "x-vercel-ip-country": "US" },
  },
  projects: [
    // Pixel density 1: at the phone's real 2.6 the browser can swap an image for a sharper size while the
    // full-page screenshot is taken, so two runs of the same page would not match.
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
