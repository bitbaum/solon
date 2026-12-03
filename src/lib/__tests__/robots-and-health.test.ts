import { describe, expect, it, vi } from "vitest";

vi.mock("../../app/sitemap", () => ({ generateSitemaps: async () => [{ id: 0 }] }));

describe("robots.txt", () => {
  it("keeps crawlers off sign-in, ?at= variants, explorer queries and the image optimizer", async () => {
    const { default: robots } = await import("../../app/robots");
    const out = await robots();
    const rule = (Array.isArray(out.rules) ? out.rules : [out.rules])[0]!;
    const disallow = rule.disallow as string[];
    for (const path of [
      "/sign-in",
      "/sign-up",
      "/*/sign-in",
      "/*/sign-up",
      "/*/places/explore?",
      "/_next/image",
      "/*?at=",
    ]) {
      expect(disallow).toContain(path);
    }
    expect(rule.crawlDelay).toBeGreaterThan(0);
  });
});

describe("the health check's memory", () => {
  it("reports heap, total, rss and external in MB", async () => {
    const { memoryMb } = await import("../../app/api/health/route");
    const mb = 1024 * 1024;
    expect(
      memoryMb({
        heapUsed: 100 * mb,
        heapTotal: 150 * mb,
        rss: 300 * mb,
        external: 5 * mb,
        arrayBuffers: 0,
      }),
    ).toEqual({ heapUsed: 100, heapTotal: 150, rss: 300, external: 5 });
  });
});

describe("the law page's canonical address", () => {
  it("is the plain act in the reader's language", async () => {
    const { lawCanonical } = await import("@/lib/law/canonical");
    expect(lawCanonical("en", "abc")).toBe("/law/abc");
    expect(lawCanonical("ko", "abc")).toBe("/ko/law/abc");
  });
});
