import { test, expect, type Page } from "@playwright/test";
import en from "../../messages/en.json";
import { brand } from "../../src/lib/brand/brand";

/** On a phone Solon is an app: a bar at the thumb, a way back, nothing over the text. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const tab = (page: Page, label: string) =>
  page.locator(".sk-tabbar").getByText(label, { exact: true });
const ASK = en.Assistant.open.replace("{brand}", brand.name);

for (const [path, width] of [
  ["/about", 390],
  ["/statistics/why", 320],
] as const) {
  test(`asking on ${path} at ${width}px takes the whole screen and closes again`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator(".ck-corner-button")).toBeHidden();
    await expect(page.locator("footer")).toBeHidden();
    await tab(page, en.Nav.tabs.ask).tap();
    const panel = page.getByRole("dialog", { name: ASK });
    await expect(panel.getByRole("textbox").first()).toBeVisible();
    await expect(panel.getByRole("button", { name: en.Chat.voice })).toBeVisible();
    expect((await panel.boundingBox())!.width).toBe(width);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });
}

test("the first tab is the reader's own town, and every other page has a way back", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("[data-where]").getByRole("link", { name: "Vaduz" }).tap();
  await expect(page).toHaveURL(/\/vaduz$/);
  await expect(tab(page, "Vaduz")).toBeVisible();
  await expect(page.locator("[data-back]")).toHaveCount(0);

  await tab(page, en.Nav.tabs.more).tap();
  await expect(page).toHaveURL(/\/menu$/);
  await page.locator("[data-app-menu] summary").first().tap();
  await page.locator("[data-app-menu]").getByRole("link", { name: "Find a law" }).tap();
  await expect(page).toHaveURL(/\/law$/);
  await page.locator("[data-back]").tap();
  await expect(page).toHaveURL(/\/menu$/);
  await tab(page, "Vaduz").tap();
  await expect(page).toHaveURL(/\/vaduz$/);
});

test("every need of a town is on the first screen, and what is asked takes the next", async ({
  page,
}) => {
  await page.goto("/zurich", { waitUntil: "networkidle" });
  const last = page.getByRole("link", { name: en.Wants.doors.help }).filter({ visible: true });
  const bar = (await page.locator(".sk-tabbar").boundingBox())!;
  const box = (await last.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(bar.y);

  await tab(page, en.Nav.tabs.ask).tap();
  const field = page.locator("[data-government-finder]").getByRole("textbox");
  await expect(field).toBeFocused();
  await field.fill("My heating has been broken since Monday");
  await page
    .locator("[data-government-finder]")
    .getByRole("button", { name: en.Chat.send, exact: true })
    .tap();
  // The answer itself needs a model's key, which CI has not (ready.test.ts covers the message).
  await expect(page.getByRole("dialog", { name: ASK })).toContainText("My heating has been broken");
});

test("where nobody is found, a person says they need it, and can take it back", async ({
  page,
}) => {
  await page.goto("/zurich/for/business", { waitUntil: "networkidle" });
  const row = page.locator("[data-wants] li").filter({ hasText: "Find customers" });
  await expect(row).toContainText(en.Wants.nobody);
  await row.getByRole("button", { name: en.Wants.need }).tap();
  await expect(row.getByRole("button", { name: en.Wants.counted })).toBeVisible();
  await expect(row).toContainText("say");
  await row.getByRole("button", { name: en.Wants.counted }).tap();
  await expect(row.getByRole("button", { name: en.Wants.need })).toBeVisible();
});
