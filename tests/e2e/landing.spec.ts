import { test, expect } from "@playwright/test";

test("the front page asks where a person lives and remembers it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Pressing a place needs the page's scripts, as the language switcher does.
  await page.goto("/", { waitUntil: "networkidle" });
  const where = page.locator("[data-where]");
  await expect(where.getByRole("combobox")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: /Change a rule/ })).toBeVisible();

  await where.getByRole("link", { name: "Vaduz" }).click();
  await expect(page).toHaveURL(/\/vaduz$/);
  await expect(page.locator("h1")).toHaveText("Vaduz");
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(where.getByRole("link").first()).toHaveText("Vaduz →");

  // A town two authorities claim is found by its name, and is not kept on the device.
  await where.getByRole("combobox").fill("Yal");
  await where.getByRole("option", { name: /Yalta/ }).click();
  await expect(page).toHaveURL(/\/yalta$/);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(where.getByRole("link").first()).toHaveText("Vaduz →");
});

test("a city's page asks what a person needs and leads to it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zurich", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toHaveText("Zürich");
  await expect(page.getByText("What do you need?")).toBeVisible();
  await expect(page.locator("[data-government-finder]").getByRole("textbox")).toBeVisible();
  // Six doors; behind one, each thing with who does it here, or that nobody was found.
  await page.getByRole("link", { name: "Help now" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/zurich\/for\/help$/);
  await expect(page.locator("[data-danger]")).toHaveAttribute("href", "tel:117");
  await page.locator("[data-wants] a[href$='/help/safety']").click();
  await expect(page.locator("[data-danger]")).toHaveAttribute("href", "tel:117");
});

test("a town two authorities claim has one page with both, and what asking can cost", async ({
  page,
}) => {
  await page.goto("/yalta", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toHaveText("Yalta");
  await expect(page.locator("[data-careful]")).toContainText("Ukraine");
  await expect(page.locator("[data-careful]")).toContainText("Russia");
  const passport = page.locator("#matter-identity");
  await expect(passport).toContainText("Russia");
  await expect(passport).toContainText("Ukraine");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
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
  await expect(page.locator('main a[href*="/sign-up"]')).toHaveAttribute("href", /for%3Daddress/);
});
