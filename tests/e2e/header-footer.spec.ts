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
