import { test, expect, type Page } from "@playwright/test";
import { MENU, SITE_SECTIONS } from "../../src/lib/site-config";
import en from "../../messages/en.json";

/** A section's panel in sitekit's masthead: a native <details>, its <summary> the button. */
const panel = (page: Page, label: string) =>
  page
    .locator("header .sk-panel")
    .filter({ has: page.locator("summary", { hasText: label }) })
    .first();

test.describe("Header & Footer", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("each panel opens its sheet with every page in it; the footer lists the site", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("header").getByRole("link", { name: en.Nav.hire })).toBeVisible();

    for (const section of MENU) {
      const details = panel(page, en.Site.sections[section.key]);
      const sheet = details.locator(".sk-panel-sheet");
      await details.locator("summary").click();
      await expect(details).toHaveAttribute("open", "");
      await expect(sheet).toBeVisible();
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
    const details = panel(page, en.Site.sections.governance);
    await details.locator("summary").click();
    await details
      .locator(".sk-panel-sheet")
      .getByRole("link", { name: new RegExp(`^${en.Site.links.decisions}`) })
      .first()
      .click();
    await expect(page).toHaveURL(/\/proposals$/);
    await expect(details.locator(".sk-panel-sheet")).toBeHidden();
  });
});
