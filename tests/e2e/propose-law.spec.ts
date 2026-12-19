import { expect, test } from "@playwright/test";

/**
 * The link a BiasLens article carries, for a visitor who has no account: it is
 * kept, through creating an account or signing in. Needs no law data.
 */
const query = new URLSearchParams({
  act: "BetmG 19b",
  title: "[test] law draft walk",
  why: "Because.",
  src: "biaslens",
  src_url: "https://example.org/article",
});
query.append("ev", "https://nerd.orangecat.ch/example");
query.append("ev", "https://www.bfs.admin.ch/example");

const open = (path: string) => `${path}?${query}`;

test.describe("suggest a law change", () => {
  test("keeps the suggestion and offers one way on", async ({ page }) => {
    await page.goto(open("/propose/law"), { waitUntil: "domcontentloaded" });
    const main = page.getByRole("main");
    await expect(main.getByText("[test] law draft walk")).toBeVisible();
    await expect(main.locator(".btn-primary")).toHaveCount(1);
    for (const name of ["Create an account", "I already have an account"]) {
      const href = await main.getByRole("link", { name }).getAttribute("href");
      const from = new URL(href!, "https://x.invalid").searchParams.get("from")!;
      const carried = new URL(from, "https://x.invalid").searchParams;
      expect(carried.getAll("ev")).toEqual(query.getAll("ev"));
      expect(carried.get("title")).toBe("[test] law draft walk");
      expect(carried.get("act")).toBe("BetmG 19b");
    }
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("does not scroll sideways on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(open("/propose/law"), { waitUntil: "domcontentloaded" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("/en redirects and keeps the query", async ({ page }) => {
    await page.goto(open("/en/propose/law"), { waitUntil: "domcontentloaded" });
    const url = new URL(page.url());
    expect(url.pathname).toBe("/propose/law");
    expect(url.searchParams.getAll("ev")).toEqual(query.getAll("ev"));
  });

  test("a draft nobody may read is a missing page", async ({ page }) => {
    for (const path of ["/propose/law/review", `/propose/law/${"0".repeat(36)}`]) {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(res!.status()).toBe(404);
    }
  });
});
