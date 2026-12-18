/**
 * The site's link map is one list, and the header may only use part of it.
 *
 * The header and the footer used to keep separate lists of routes, and a page
 * removed from one survived in the other. Now SITE_SECTIONS is the only list,
 * and these tests are what make "a subset of it" structural rather than a hope.
 */
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import {
  HIRE_HREF,
  MENU,
  NAV_GROUPS,
  PRIMARY_NAV,
  SITE_LINKS,
  SITE_SECTIONS,
  isTranslatedRoute,
} from "@/lib/site-config";
import en from "../../../messages/en.json";
import { findUseCase } from "@/lib/content/use-cases";

const internal = (href: string) => href.startsWith("/");

/** The page file a route would render from, across route groups. */
function routeExists(href: string): boolean {
  const app = path.join(process.cwd(), "src/app", "[locale]");
  const segments = href === "/" ? [] : href.slice(1).split("/");
  const candidates = [
    path.join(app, ...segments, "page.tsx"),
    path.join(app, "(dashboard)", ...segments, "page.tsx"),
  ];
  if (candidates.some((c) => existsSync(c))) return true;
  // /for/<slug> is one dynamic page; the slug must be a registered use case.
  if (segments[0] === "for" && segments.length === 2) {
    return existsSync(path.join(app, "for", "[slug]", "page.tsx")) && !!findUseCase(segments[1]);
  }
  return false;
}

describe("SITE_SECTIONS", () => {
  it("links only to pages that exist", () => {
    const missing = SITE_LINKS.filter((l) => internal(l.href) && !routeExists(l.href));
    expect(missing.map((l) => l.href)).toEqual([]);
  });

  it("names every page once", () => {
    const hrefs = SITE_LINKS.map((l) => l.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("gives every section and link an English name", () => {
    for (const section of SITE_SECTIONS) {
      expect(en.Site.sections[section.key].trim()).not.toBe("");
      for (const link of section.children) expect(en.Site.links[link.key].trim()).not.toBe("");
      expect(section.children.length).toBeGreaterThan(0);
    }
  });
});

describe("MENU", () => {
  it("gives every page in a panel a one-line description", () => {
    const missing = MENU.flatMap((s) => s.children).filter((l) => !en.Site.desc[l.key]?.trim());
    expect(missing.map((l) => l.key)).toEqual([]);
  });

  it("features only pages that exist", () => {
    const known = new Set(SITE_LINKS.map((l) => l.href));
    const bad = MENU.filter((s) => s.feature && !known.has(s.feature.href));
    expect(bad.map((s) => s.key)).toEqual([]);
  });

  it("gives every panel an overview page and a summary", () => {
    for (const s of MENU) {
      expect(routeExists(s.href)).toBe(true);
      expect(en.Site.sectionDesc[s.key].trim()).not.toBe("");
    }
  });
});

describe("PRIMARY_NAV", () => {
  it("is a subset of the site map", () => {
    const known = new Set(SITE_LINKS.map((l) => l.href));
    expect(PRIMARY_NAV.filter((l) => !known.has(l.href))).toEqual([]);
    expect(known.has(HIRE_HREF)).toBe(true);
  });

  it("stays short enough to fit on one line", () => {
    // Six mega-menus wrapped the header onto two lines at 1440px. Three links
    // plus sign-in plus one call to action is the budget.
    expect(PRIMARY_NAV.length).toBeLessThanOrEqual(4);
  });
});

describe("NAV_GROUPS", () => {
  it("names every page of the site map once, so the narrow menu reaches all of them", () => {
    const hrefs = NAV_GROUPS.flatMap((g) => g.children.map((l) => l.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(new Set(hrefs)).toEqual(new Set(SITE_LINKS.map((l) => l.href)));
  });

  it("opens with MENU's panels, in MENU's order, each leading with MENU's pages", () => {
    // globals.css hides every group after the fourth on a wide screen.
    expect(MENU).toHaveLength(4);
    const panels = NAV_GROUPS.slice(0, MENU.length);
    expect(panels.map((g) => g.key)).toEqual(MENU.map((m) => m.key));
    expect(NAV_GROUPS.slice(MENU.length).every((g) => !g.panel)).toBe(true);
    MENU.forEach((m, i) => {
      expect(panels[i].panel).toBe(true);
      expect(panels[i].href).toBe(m.href);
      expect(panels[i].children.slice(0, m.children.length)).toEqual(m.children);
    });
  });

  it("gives every page in it a one-line description", () => {
    const links = NAV_GROUPS.flatMap((g) => g.children);
    expect(links.filter((l) => !en.Site.desc[l.key]?.trim()).map((l) => l.key)).toEqual([]);
  });
});

describe("isTranslatedRoute", () => {
  it("takes whole sections by prefix and single pages by path", () => {
    expect(isTranslatedRoute("/places")).toBe(true);
    expect(isTranslatedRoute("/places/switzerland/zurich")).toBe(true);
    expect(isTranslatedRoute("/placesque")).toBe(false);
    expect(isTranslatedRoute("/hire")).toBe(true);
    expect(isTranslatedRoute("/hire/more")).toBe(false);
  });

  it("takes the pages that read the Amend messages in the languages that have them", () => {
    const id = "c59a78e4-f194-4af5-9a00-eb426cbded06";
    const pages = [`/law/${id}`, `/law/${id}/amend`, "/law/amendments", `/law/amendments/${id}`];
    for (const page of pages) {
      for (const locale of ["de", "fr", "it", "ru"] as const) {
        expect(isTranslatedRoute(page, locale), `${locale} ${page}`).toBe(true);
      }
      expect(isTranslatedRoute(page), page).toBe(false);
    }
    // Only those pages: not a lookalike, not another law page.
    expect(isTranslatedRoute("/law/not-an-id", "de")).toBe(false);
    expect(isTranslatedRoute(`/law/${id}/other`, "de")).toBe(false);
  });
});
