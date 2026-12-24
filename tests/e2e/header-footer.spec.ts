import { test, expect, type Page } from "@playwright/test";
import { MENU, SITE_SECTIONS } from "../../src/lib/site-config";
import en from "../../messages/en.json";

/** A section's panel in sitekit's masthead: a native <details>, its <summary> the button. */
const panel = (page: Page, label: string) =>
  page
    .locator("header .sk-panel")
    .filter({ has: page.locator("summary", { hasText: label }) })
    .first();

/**
 * Open a panel. Hydrating closes every menu (sitekit's MenuDismiss), so a click
 * that lands before it is undone: click only while the sheet is still hidden.
 */
async function openPanel(page: Page, label: string) {
  const details = panel(page, label);
  const sheet = details.locator(".sk-panel-sheet");
  await expect(async () => {
    if (!(await sheet.isVisible())) await details.locator("summary").click();
    await expect(sheet).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  return { details, sheet };
}

test.describe("Header & Footer", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("each panel opens its sheet with every page in it; the footer lists the site", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("header").getByRole("link", { name: en.Nav.hire })).toBeVisible();

    for (const section of MENU) {
      const { details, sheet } = await openPanel(page, en.Site.sections[section.key]);
      await expect(details).toHaveAttribute("open", "");
      for (const link of section.children) {
        await expect(
          sheet.getByRole("link", { name: new RegExp(`^${en.Site.links[link.key]}`) }).first(),
        ).toBeVisible();
      }
      if (section.feature) {
        await expect(sheet.locator(".sk-panel-featured img")).toBeVisible();
      }
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
    }

    const footer = page.locator("footer");
    for (const section of SITE_SECTIONS) {
      await expect(
        footer.getByText(en.Site.sections[section.key], { exact: true }).first(),
      ).toBeVisible();
    }
  });

  test("a link in a panel navigates and closes the panel", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const { sheet } = await openPanel(page, en.Site.sections.governance);
    await sheet
      .getByRole("link", { name: new RegExp(`^${en.Site.links.decisions}`) })
      .first()
      .click();
    await expect(page).toHaveURL(/\/proposals$/);
    await expect(sheet).toBeHidden();
  });
});

test.describe("the assistant, on every page", () => {
  for (const [path, width] of [
    ["/about", 1280],
    ["/about", 390],
    ["/statistics/why", 390],
  ] as const) {
    test(`opens beside ${path} at ${width}px and closes on Escape`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path, { waitUntil: "networkidle" });
      await page.locator("header").getByRole("button", { name: en.Assistant.open }).first().click();
      const panel = page.getByRole("dialog", { name: en.Assistant.title });
      await expect(panel.getByRole("textbox").first()).toBeVisible();
      await expect(panel.getByRole("button", { name: en.Chat.voice })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
    });
  }

  test("is in the phone menu where the bar has no room for it", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/about", { waitUntil: "networkidle" });
    await page.locator("header .sk-grouped-menu summary").first().click();
    await page
      .locator("header")
      .getByRole("button", { name: en.Assistant.open })
      .filter({ visible: true })
      .click();
    await expect(page.getByRole("dialog", { name: en.Assistant.title })).toBeVisible();
  });
});
