import { describe, expect, it } from "vitest";
import { localizeRoute } from "@/lib/config/law/routes";
import type { RouteText } from "@/lib/config/law/route-types";
import { EU_ROUTES } from "@/lib/config/law/routes-eu";
import { MIDDLE_EAST_ROUTES } from "@/lib/config/law/routes-middle-east";
import { SAUDI_ROUTES } from "@/lib/config/law/routes-sa";
import { LOCAL_SAY_EXAMPLES, WORLD_ROUTES } from "@/lib/config/law/routes-world";

const ALL = [...EU_ROUTES, ...SAUDI_ROUTES, ...MIDDLE_EAST_ROUTES, ...WORLD_ROUTES];
const LOCALES = ["de", "fr", "it", "ru", "zh", "ja", "ko"] as const;

/** The words of a route a reader sees, in one string. */
function wordsOf(t: Pick<RouteText, "name" | "whoMaySign" | "outcome"> & Partial<RouteText>) {
  return [
    t.name,
    t.whoMaySign,
    t.alsoBy,
    t.signatureBase,
    ...(t.alsoRequired ?? []),
    t.cannotChange,
    t.outcome,
    t.concerns,
  ]
    .filter(Boolean)
    .join(" | ");
}

/**
 * The numbers a text states, thousands separators removed ("4,717,396" and
 * "4 717 396" are one number). A count of millions is left out: Chinese,
 * Japanese and Korean write "8 million" as "800万".
 */
function numbersIn(text: string): Set<string> {
  const joined = text.replace(/(\d)[\s.,'’  ](?=\d)/g, "$1");
  const out = new Set<string>();
  for (const m of joined.matchAll(/\d+(?!\d)(?!\s*million)/g)) out.add(m[0]);
  return out;
}

describe("world routes in every language", () => {
  it("give every route its words in every other language, field for field", () => {
    for (const route of ALL) {
      for (const locale of LOCALES) {
        const text = route.text?.[locale];
        const at = `${route.key} ${locale}`;
        expect(text, at).toBeDefined();
        expect(text!.name.trim(), at).not.toBe("");
        expect(text!.whoMaySign.trim(), at).not.toBe("");
        expect(text!.outcome.trim(), at).not.toBe("");
        expect(text!.alsoRequired?.length ?? 0, at).toBe(route.alsoRequired?.length ?? 0);
        expect(!!text!.cannotChange, at).toBe(!!route.cannotChange);
        expect(!!text!.alsoBy, at).toBe(!!route.alsoBy);
        expect(!!text!.concerns, at).toBe(!!route.concerns);
        const percent = !!route.signatures && "percent" in route.signatures;
        expect(!!text!.signatureBase, at).toBe(percent);
      }
    }
  });

  it("keep every number the English states", () => {
    const lost: string[] = [];
    for (const route of ALL) {
      const english = numbersIn(wordsOf(route));
      for (const locale of LOCALES) {
        const translated = numbersIn(wordsOf(route.text![locale]!));
        for (const n of english) if (!translated.has(n)) lost.push(`${route.key} ${locale} ${n}`);
      }
    }
    expect(lost).toEqual([]);
  });

  it("write German the Swiss way, without ß", () => {
    for (const route of ALL) expect(wordsOf(route.text!.de!), route.key).not.toContain("ß");
    for (const e of LOCAL_SAY_EXAMPLES) expect(e.text?.de?.what, e.place).not.toContain("ß");
  });

  it("localize the fields the route card prints, and keep the bar, sources and links", () => {
    const route = WORLD_ROUTES.find((r) => r.key === "cl-local-municipal-plebiscite")!;
    for (const locale of LOCALES) {
      const local = localizeRoute(route, locale);
      expect(local.alsoBy, locale).toBe(route.text![locale]!.alsoBy);
      expect(local.concerns, locale).toBe(route.text![locale]!.concerns);
      expect(local.signatures, locale).toEqual({
        percent: (route.signatures as { percent: number }).percent,
        of: route.text![locale]!.signatureBase,
      });
      expect(local.source.url, locale).toBe(route.source.url);
      expect(local.window, locale).toEqual(route.window);
    }
    expect(localizeRoute(route, "en")).toBe(route);
  });
});

describe("local-say examples in every language", () => {
  it("say what changed in every other language and keep every number", () => {
    const lost: string[] = [];
    for (const e of LOCAL_SAY_EXAMPLES) {
      const english = numbersIn(e.what);
      for (const locale of LOCALES) {
        const text = e.text?.[locale];
        const at = `${e.place} ${e.year} ${locale}`;
        expect(text?.what.trim(), at).toBeTruthy();
        const translated = numbersIn(text!.what);
        for (const n of english) if (!translated.has(n)) lost.push(`${at} ${n}`);
      }
    }
    expect(lost).toEqual([]);
  });
});
