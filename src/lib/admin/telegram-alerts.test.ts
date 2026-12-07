import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { alertText, sendLimitAlerts, telegramConfigured } = await import("./telegram-alerts");

describe("alertText", () => {
  it("names the invitation, the threshold, the counts and the admin link", () => {
    const text = alertText({ kind: "visitors_75", count: 750, limit_at: 1000, title: "Aung & May", slug: "aung-and-may" }, "https://example.test");
    expect(text).toContain('"Aung & May" has reached 75% of its visitor limit.');
    expect(text).toContain("750 of 1,000.");
    expect(text).toContain("https://example.test/admin/weddings/aung-and-may/details");
  });

  it("says the limit is reached at 100 % and falls back to the link code without a title", () => {
    const text = alertText({ kind: "rsvps_100", count: 300, limit_at: 300, title: "", slug: "g4tc58rfan5e" }, "https://example.test");
    expect(text).toContain('"g4tc58rfan5e" has reached its RSVP limit.');
  });
});

describe("sendLimitAlerts", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("does nothing, and calls nobody, when Telegram is not configured", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    vi.stubEnv("TELEGRAM_CHAT_ID", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    expect(telegramConfigured()).toBe(false);
    await sendLimitAlerts();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
