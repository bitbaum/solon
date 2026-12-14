import { test, expect, type Page } from "@playwright/test";
import en from "../../messages/en.json";

/**
 * The globe goes one level per tap, and Back one level up (George, 2026-11-20:
 * a tap on Wyoming zoomed in, and the next tap chose a county, never Wyoming).
 * United States → Wyoming → a county → a town, on a phone: the state by name
 * from the list beside the globe, the county by a tap on the middle of the
 * globe (the county under the thumb, never a town or Wyoming again), the town
 * from the list; then Back, one level at a time. Also: a tap on the middle of
 * the United States chooses a state, never a county.
 *
 * Skips where the database holds no places in the United States (CI's holds
 * them only once the US integration spec has imported Wyoming). Where the
 * counties' boundary file is not served (CI has none), Wyoming still opens
 * whole with its page, and the check stops before the counties it cannot
 * draw. Runs against the live site with `BASE_URL`.
 */

/** Whether the outlines of the United States' drawn places are served, so its counties can be drawn. */
async function countiesDrawn(page: Page): Promise<boolean> {
  const map = await page.request.get("/api/v1/places/map?pack=united_states");
  if (!map.ok()) return false;
  const href = ((await map.json()) as { resource?: { href?: string } }).resource?.href;
  return href ? (await page.request.head(href)).ok() : false;
}

const place = (page: Page) => page.getByTestId("globe-place");

async function tapMiddle(page: Page) {
  const canvas = page.locator("canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

// A place's button also says how much law Solon holds there ("Wyoming45 laws"): match the text's start.

/** The list of what lies one level inside the place open, opened if it is closed. */
async function openInside(page: Page, name: string) {
  const list = page.locator("details", {
    has: page.locator("summary", { hasText: `Inside ${name}` }),
  });
  if (!(await list.evaluate((d: HTMLDetailsElement) => d.open))) {
    await list.locator("summary").click();
  }
  return list;
}

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("the globe opens one level per tap and goes back one level at a time", async ({ page }) => {
  await page.goto("/places?in=us", { waitUntil: "domcontentloaded" });
  await expect(place(page)).toHaveText("United States", { timeout: 30_000 });
  // Wyoming's counties are drawn only where their boundary file is served.
  await expect(page.locator("summary", { hasText: /^Inside United States/ })).toBeVisible({
    timeout: 30_000,
  });
  const wyoming = (await openInside(page, "United States")).locator("li button", {
    hasText: /^Wyoming/,
  });
  // Counted at once, the list had not opened yet and the check skipped on live (2026-11-20).
  const drawn = await wyoming.waitFor({ timeout: 10_000 }).then(
    () => true,
    () => false,
  );
  test.skip(!drawn, "the database draws no places in the United States");

  // The middle of the United States is a state, never a county.
  await page.waitForTimeout(1_500); // the flight to the country ends
  await tapMiddle(page);
  await expect(place(page)).not.toHaveText("United States");
  await expect(place(page)).not.toHaveText(/County$/);
  await page.getByTestId("globe-back").click();
  await expect(place(page)).toHaveText("United States");

  // United States → Wyoming: the state itself, whole, with its page.
  await (
    await openInside(page, "United States")
  )
    .locator("li button", { hasText: /^Wyoming/ })
    .click();
  await expect(place(page)).toHaveText("Wyoming");
  await expect(page.getByTestId("globe-profile")).toHaveAttribute("href", /\/wyoming$/);

  test.skip(!(await countiesDrawn(page)), "the counties' boundary file is not served");

  // Wyoming → a county: the tap lands on one of Wyoming's counties.
  await page.waitForTimeout(1_500);
  await tapMiddle(page);
  await expect(place(page)).toHaveText(/County$/);
  const county = await place(page).innerText();
  await expect(page.getByTestId("globe-profile")).toHaveAttribute("href", /\/wyoming\/[^/]+$/);

  // A county → a town in it, the last level: named, its size, and said not to be held yet.
  const towns = (await openInside(page, county)).locator("li button");
  expect(await towns.count(), `${county} lists its towns`).toBeGreaterThan(0);
  const town = await towns.first().innerText();
  await towns.first().click();
  await expect(place(page)).toHaveText(town);
  await expect(page.getByTestId("globe-bar")).toContainText(
    en.Atlas.notHeld.replace("{place}", town),
  );

  // Back: one level each, to the world.
  for (const above of [county, "Wyoming", "United States", en.Atlas.world]) {
    await page.getByTestId("globe-back").click();
    await expect(place(page)).toHaveText(above);
  }
  await expect(page.getByTestId("globe-back")).toHaveCount(0);
});

test("the globe's controls are within a thumb's reach and the legend is always shown", async ({
  page,
}) => {
  await page.goto("/places?in=us", { waitUntil: "domcontentloaded" });
  await expect(place(page)).not.toHaveText(en.Atlas.world, { timeout: 30_000 });
  for (const control of [
    page.getByTestId("globe-back"),
    page.getByRole("button", { name: en.Law.globe.zoomIn }),
    page.getByRole("button", { name: en.Law.globe.zoomOut }),
  ]) {
    const box = (await control.boundingBox())!;
    expect(box.width, await control.innerText()).toBeGreaterThanOrEqual(44);
    expect(box.height, await control.innerText()).toBeGreaterThanOrEqual(44);
  }
  const legend = page.getByTestId("globe-legend");
  await expect(legend).toContainText(en.Atlas.legendTitle);
  await expect(legend).toContainText(en.Atlas.legendNone);
  // A vertical swipe over the globe scrolls the page: the globe does not claim it.
  const touch = await page
    .locator("canvas")
    .first()
    .evaluate((c) => getComputedStyle(c).touchAction);
  expect(touch).toBe("pan-y");
});
