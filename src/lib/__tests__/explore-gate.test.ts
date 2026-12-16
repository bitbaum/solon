import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy from "../../proxy";
import { hasFilters, isExplorePath } from "../explore-gate";
import { answerOf, issue, PASS_COOKIE } from "../reader-pass";

const FILTERED = "/de/places/explore?all=1&hl=1002&x=population&y=vote-6010";
const BROWSER = "Mozilla/5.0 Chrome/131";

const pass = () => {
  const { nonce, seal } = issue();
  return `${PASS_COOKIE}=${nonce}.${answerOf(nonce)}.${seal}`;
};
let last = 0;
/** A new address every time, like the scraper: no per-address limit is in play. */
const get = (path: string, extra: Record<string, string> = {}) =>
  proxy(
    new NextRequest(`https://solon.test${path}`, {
      headers: {
        "x-forwarded-for": `203.0.113.${++last}`,
        "user-agent": BROWSER,
        accept: "text/html",
        ...extra,
      },
    }),
  );
const rendered = (r: Response) =>
  r.headers.get("x-middleware-rewrite") !== null || r.headers.has("x-middleware-next");

describe("the explorer's gate", () => {
  it("answers a filtered address without a pass with the small page, not the explorer", async () => {
    const res = get(FILTERED);
    expect(res.status).toBe(503);
    expect(rendered(res)).toBe(false);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const html = await res.text();
    // The script loads the same address again, so the filters are kept.
    expect(html).toContain("location.replace(location.href)");
    expect(html).toContain('<a href="/de/places/explore">');
  });

  it("does so in every language, also for a forged pass", () => {
    for (const path of ["/places/explore?sort=jobs", "/ko/places/explore?hl=1"]) {
      expect(rendered(get(path))).toBe(false);
      expect(rendered(get(path, { cookie: `${PASS_COOKIE}=abcdefgh.1.nope` }))).toBe(false);
    }
  });

  it("draws the filtered page for a reader with a pass", () => {
    expect(rendered(get(FILTERED, { cookie: pass() }))).toBe(true);
  });

  it("leaves the plain explorer open", () => {
    expect(rendered(get("/de/places/explore"))).toBe(true);
    expect(rendered(get("/places/explore"))).toBe(true);
  });

  it("leaves the box's own checks alone", () => {
    expect(rendered(get(FILTERED, { "x-forwarded-for": "127.0.0.1" }))).toBe(true);
  });

  it("still sends a named crawler to the plain address", () => {
    const res = get(FILTERED, { "user-agent": "Googlebot/2.1" });
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://solon.test/de/places/explore");
  });

  it("reads Next's own parameter as no filter, and an encoded path as the explorer", () => {
    expect(hasFilters("?_rsc=abc")).toBe(false);
    expect(hasFilters("?_rsc=abc&hl=1")).toBe(true);
    expect(hasFilters("?")).toBe(false);
    expect(isExplorePath("/de/places/%65xplore")).toBe(true);
    expect(isExplorePath("/places/explore-else")).toBe(false);
  });
});
