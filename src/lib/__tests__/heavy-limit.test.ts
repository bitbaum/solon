import { describe, expect, it } from "vitest";
import {
  addressOf,
  bucketMap,
  crawlerName,
  heavyKind,
  heavyMayServe,
  MAX_KEYS,
} from "../heavy-limit";

describe("heavy routes", () => {
  it("names the routes that cost the most, in any language", () => {
    expect(heavyKind("/law/abc")).toBe("page");
    expect(heavyKind("/de/law/abc")).toBe("page");
    expect(heavyKind("/ko/places/explore")).toBe("page");
    expect(heavyKind("/statistics")).toBe("page");
    expect(heavyKind("/api/v1/law/acts/x")).toBe("api");
    expect(heavyKind("/_next/image")).toBe("image");
    expect(heavyKind("/")).toBeNull();
    expect(heavyKind("/hire")).toBeNull();
    expect(heavyKind("/api/health")).toBeNull();
  });
});

describe("per-address buckets", () => {
  it("refuses one address past its burst and leaves another alone", () => {
    const m = bucketMap(1, 5);
    const at = 1_000_000;
    const first = Array.from({ length: 9 }, () => m.take("74.7.241.17", at));
    expect(first.filter(Boolean)).toHaveLength(5);
    expect(m.take("203.0.113.9", at)).toBe(true);
    expect(m.take("74.7.241.17", at + 2000)).toBe(true);
  });

  it("stays bounded under a scan from many addresses", () => {
    const m = bucketMap(1, 5, 100);
    for (let i = 0; i < 5_000; i++) m.take(`10.0.${i >> 8}.${i & 255}`, i);
    expect(m.size()).toBe(100);
    expect(MAX_KEYS).toBeLessThanOrEqual(10_000);
  });

  it("forgets the least recently used, not the busiest", () => {
    const m = bucketMap(1, 2, 2);
    m.take("a", 0);
    m.take("b", 0);
    m.take("a", 0); // a is the newest now; its bucket is empty
    m.take("c", 0); // b goes
    expect(m.take("a", 0)).toBe(false);
  });
});

describe("heavyMayServe", () => {
  it("never limits the box's own checks (no address)", () => {
    for (let i = 0; i < 500; i++) expect(heavyMayServe("api", "", null, 5)).toBe(true);
  });

  it("limits a named crawler across all its addresses", () => {
    const at = 9_000_000;
    let served = 0;
    for (let i = 0; i < 100; i++) {
      if (heavyMayServe("page", `198.51.100.${i}`, "testbot", at)) served++;
    }
    expect(served).toBeLessThan(25);
  });
});

describe("who is asking", () => {
  it("reads the first forwarded address", () => {
    expect(addressOf("74.7.241.17, 10.0.0.1")).toBe("74.7.241.17");
    expect(addressOf(null)).toBe("");
  });
  it("names a crawler by its token", () => {
    const re = /gptbot|claudebot/i;
    expect(crawlerName("Mozilla/5.0 (compatible; GPTBot/1.2)", re)).toBe("gptbot");
    expect(crawlerName("Mozilla/5.0 Chrome/120", re)).toBeNull();
  });
});
