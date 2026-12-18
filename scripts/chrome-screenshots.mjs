/**
 * The header and footer, photographed: three pages (the home page, the one
 * whose header sits over a dark photograph, a section page) at five widths,
 * light and dark, with the menu or a panel closed and open, plus the footer.
 * CI uploads the folder as an artifact, so a change to the chrome is judged
 * on the real pages, not on a test's assertions alone. Each page's <head>
 * (title, description, share card, canonical, icons, manifest) is written
 * beside them as head-<page>.txt, to compare with the live site's.
 *
 *   node scripts/chrome-screenshots.mjs [base-url] [out-dir]
 *
 * It also runs against the live site, for the "before" of a change: the
 * selectors try sitekit's masthead first and the old hand-built header after.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[3] ?? "chrome-screenshots";
const PAGES = [
  { slug: "home", path: "/", panel: "Governance" },
  { slug: "new-era", path: "/governance/new-era", panel: "Governance" },
  // A section page that renders without a database (CI has none).
  { slug: "governance", path: "/governance", panel: "Data" },
];
const WIDTHS = [360, 390, 1024, 1280, 1440];

/** The first of these that is visible, clicked. */
async function clickFirstVisible(page, selectors) {
  for (const selector of selectors) {
    const target = page.locator(selector).filter({ visible: true }).first();
    if (await target.count()) {
      await target.click();
      return selector;
    }
  }
  return null;
}

/**
 * The bar in numbers: each visible control's box in screen order, the gap
 * before it, the room left at the row's end, sideways overflow, and which
 * sitekit folds are on. The widths where the row is tightest (1024, where it
 * stops collapsing; 1100; 1279, the last width before 1280's spacing).
 */
const BAR_WIDTHS = [1024, 1100, 1279];
async function measureBar(page) {
  return page.evaluate(() => {
    const row = document.querySelector("header .sk-masthead-row");
    if (!row) return "no .sk-masthead-row";
    const style = getComputedStyle(row);
    const box = row.getBoundingClientRect();
    const start = box.left + parseFloat(style.paddingLeft);
    const end = box.right - parseFloat(style.paddingRight);
    const shown = [...row.querySelectorAll("a, button, summary, select, input")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 && r.height > 0 && r.top < 100 && getComputedStyle(el).visibility !== "hidden"
        );
      })
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .sort((a, b) => a.r.left - b.r.left);
    let prev = start;
    const lines = shown.map(({ el, r }) => {
      const name = (el.getAttribute("aria-label") || el.textContent || "").trim();
      const line = `${name.replace(/\s+/g, " ").slice(0, 20).padEnd(20)} ${Math.round(r.left)}–${Math.round(r.right)} w${Math.round(r.width)} h${Math.round(r.height)} gap ${Math.round(r.left - prev)}`;
      prev = Math.max(prev, r.right);
      return line;
    });
    const masthead = document.querySelector(".sk-masthead");
    const folds = masthead
      ? [...masthead.attributes].map((a) => a.name).filter((n) => n.startsWith("data-sk"))
      : [];
    const menu = document.querySelector(".sk-grouped-menu--narrow > summary");
    const menuShown = Boolean(menu && menu.getBoundingClientRect().width > 0);
    const sideways = document.documentElement.scrollWidth - window.innerWidth;
    return [
      ...lines,
      `room at the end: ${Math.round(end - prev)}px`,
      `menu button: ${menuShown ? "shown" : "hidden"}`,
      `sideways scroll: ${sideways}px`,
      `masthead: ${folds.join(" ")}`,
    ].join("\n");
  });
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const scheme of ["light", "dark"]) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: width < 600 ? 800 : 900 },
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    for (const { slug, path, panel } of PAGES) {
      const page = await context.newPage();
      const name = `${slug}-${width}-${scheme}`;
      await page.goto(base + path, { waitUntil: "networkidle", timeout: 60_000 });
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/${name}-closed.png` });
      if (scheme === "light" && width === WIDTHS[0]) {
        const head = await page.evaluate(() =>
          [...document.head.querySelectorAll("title, meta, link")]
            .map((el) => el.outerHTML)
            .filter((tag) =>
              /<title|description|og:|twitter:|canonical|icon|manifest|alternate/.test(tag),
            )
            .join("\n"),
        );
        writeFileSync(`${out}/head-${slug}.txt`, `${head}\n`);
      }
      const opened = await clickFirstVisible(page, [
        // A phone or tablet: the menu.
        "header .sk-grouped-menu--narrow > summary",
        'header button[aria-controls="site-menu"]',
        // A wide screen: the section's panel.
        `header .sk-panel > summary:has-text("${panel}")`,
        `header button[aria-controls^="panel-"]:has-text("${panel}")`,
      ]);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${out}/${name}-open.png` });
      if (!opened) console.warn(`${name}: nothing to open`);
      if (slug === "governance") {
        // A fresh load, so no open menu covers it.
        await page.goto(base + path, { waitUntil: "networkidle", timeout: 60_000 });
        const footer = page.locator("footer").first();
        await footer.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await footer.screenshot({ path: `${out}/footer-${width}-${scheme}.png` });
      }
      await page.close();
    }
    await context.close();
  }
}
for (const width of BAR_WIDTHS) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle", timeout: 60_000 });
  // Sign in resolves after load; the bar folds again when it does.
  await page.waitForTimeout(3000);
  writeFileSync(`${out}/bar-${width}.txt`, `${await measureBar(page)}\n`);
  await page.screenshot({
    path: `${out}/bar-${width}.png`,
    clip: { x: 0, y: 0, width, height: 80 },
  });
  await context.close();
}
await browser.close();
console.log(`screenshots in ${out}`);
