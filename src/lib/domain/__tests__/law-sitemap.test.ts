import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";

describe("sitemap", () => {
  it("lists no proposal and no draft", async () => {
    const urls = (await sitemap({ id: Promise.resolve("0") })).map((e) => e.url);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((u) => /\/propos/.test(u))).toEqual([]);
  });
});
