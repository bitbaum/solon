import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import proxy from "../../proxy";

// While the guard is up (load-shed.ts `guardUntil`), a request without a reader's pass gets
// the small "busy" page whose script earns one. A link preview runs no script, so unless it
// is named as a crawler every shared link shows "Solon is busy" (2026-12-18).
const state = globalThis as unknown as { solonGuardUntil?: number };

// A page drawn from the database: the front page is built ahead and always sent (entry-pages.ts).
const get = (ua: string, ip: string, path = "/de/law") =>
  proxy(
    new NextRequest(`https://solon.test${path}`, {
      headers: { "x-forwarded-for": ip, "user-agent": ua, accept: "text/html,*/*" },
    }),
  );

const isBusyPage = async (response: Response) =>
  response.status === 503 || (await response.clone().text()).includes("ausgelastet");

describe("link previews while the guard is up", () => {
  beforeEach(() => {
    state.solonGuardUntil = Date.now() + 60 * 60_000;
  });
  afterEach(() => {
    state.solonGuardUntil = 0;
  });

  it.each([
    ["WhatsApp", "WhatsApp/2.23.20.0 A"],
    ["Signal (names itself WhatsApp)", "WhatsApp/2"],
    [
      "Teams and Skype",
      "Mozilla/5.0 (Windows NT 6.1; WOW64) SkypeUriPreview Preview/0.5 skype-url-preview@microsoft.com",
    ],
    ["Mastodon", "http.rb/5.1.1 (Mastodon/4.2.1; +https://mastodon.social/)"],
    ["Iframely (Notion, Medium)", "Iframely/1.3.1 (+https://iframely.com/docs/about)"],
    ["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
    ["Slack", "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)"],
  ])("serves %s the page, not the busy page", async (_, ua) => {
    expect(await isBusyPage(get(ua, "198.51.100.20"))).toBe(false);
  });

  it("still gives a downloader that names itself a browser the busy page (2026-11-30)", async () => {
    const scraper =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36";
    const response = get(scraper, "116.204.96.216");
    expect(response.status).toBe(503);
    expect(await isBusyPage(response)).toBe(true);
  });

  it("never holds anybody back from a town's page (2026-12-29)", async () => {
    const reader = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Safari/604.1";
    expect(await isBusyPage(get(reader, "198.51.100.21", "/de/zurich"))).toBe(false);
  });
});
