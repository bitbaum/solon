import { test, expect } from "@playwright/test";

test("the front page asks what a person needs, for the place they live in", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Pressing a place needs the page's scripts, as the language switcher does.
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveText("What do you need?");
  const start = page.locator("[data-start]");
  await expect(start.getByRole("textbox")).toBeVisible();

  await start.getByRole("button", { name: "Vaduz" }).click();
  const safety = page.locator("main").getByRole("link", { name: "I do not feel safe" });
  await expect(safety).toHaveAttribute("href", "/government/vaduz/help/safety");
  await expect(page.locator("main").getByRole("link", { name: "Change a rule" })).toBeVisible();

  // The place is remembered, and a place not built yet says so.
  await page.reload({ waitUntil: "networkidle" });
  await expect(start).toHaveAttribute("data-start", "vaduz");
  await start.getByRole("button", { name: "Somewhere else" }).click();
  await expect(start.getByRole("link", { name: "Find my place" })).toBeVisible();

  await page.goto("/government/zurich/help/safety", { waitUntil: "domcontentloaded" });
  await expect(page.locator("[data-danger]")).toHaveAttribute("href", "tel:117");
});

test("how groups decide has its own page", async ({ page }) => {
  await page.goto("/decide", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toContainText("Decide together.");
  await expect(page.getByRole("heading", { name: "Three steps. Nothing hidden." })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Any group that decides together." }),
  ).toBeVisible();
});

test("somebody can be asked to confirm an address, without an office", async ({ page }) => {
  await page.goto("/government/zurich/do/residence-confirmation", {
    waitUntil: "domcontentloaded",
  });
  await page.locator("[data-without-office]").getByRole("link").click();
  await expect(page).toHaveURL(/\/certificates\/ask\/address$/);
  await expect(page.getByRole("button", { name: "Ask somebody to confirm it" })).toBeVisible();
  await page.getByRole("link", { name: "Confirm where somebody lives" }).click();
  // Whoever was asked signs up and comes back to the same question.
  await expect(page.getByRole("link", { name: "Sign up" }).last()).toHaveAttribute(
    "href",
    /for%3Daddress|for=address/,
  );
});
