import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/routing";
import { localized } from "@/lib/places/place-view";
import { configTranslation } from "../config-catalog";
import { CONFIG_TEXT_SETS, textsIn, untranslated } from "../config-texts";

/** The numbers in a text whatever their separators: "8:00" is 8, "1,500" is "1\u202f500". */
const numbers = (text: string): number[] =>
  [...text.replace(/(?<=\d)[\s.,'’](?=\d{3}(?!\d))/g, "").matchAll(/\d+/g)]
    .map((m) => Number(m[0]))
    .filter((n) => n !== 0);

describe("the configuration's texts in every language", () => {
  it.each(locales.filter((l) => l !== "en"))(
    "every text a translated page shows has words in %s",
    (locale) => {
      expect(untranslated(locale, configTranslation)).toEqual([]);
    },
  );

  it("keeps the numbers of what an authority asks, in every language", () => {
    const services = CONFIG_TEXT_SETS.filter((s) => s.key.startsWith("services"));
    const wrong = textsIn(services.map((s) => s.value)).flatMap((text) => {
      const own = [text.en!, text.de ?? ""].map(numbers);
      return locales.flatMap((locale) => {
        const said = text[locale] || configTranslation(text.en!, locale);
        if (!said) return [];
        const lost = own[0]!.filter((n) => !numbers(said).includes(n));
        // A small number may be a word in one language and a digit in another, a month above all;
        // "day and night" may be 24 hours.
        const added = numbers(said).filter(
          (n) => n > 12 && n !== 24 && !own.some((o) => o.includes(n)),
        );
        return lost.length || added.length
          ? [`${locale} lost ${lost} added ${added}: ${said}`]
          : [];
      });
    });
    expect(wrong).toEqual([]);
  });

  it("finds texts wherever they sit, and only localized ones", () => {
    const found = textsIn({ a: [{ en: "x", de: "y" }], b: { label: { en: "z" } }, n: 1, s: "s" });
    expect(found).toEqual([{ en: "x", de: "y" }, { en: "z" }]);
    expect(CONFIG_TEXT_SETS.some((s) => textsIn(s.value).length > 100)).toBe(true);
  });

  it("prefers the configuration's own words, then the catalog, then English", () => {
    expect(localized({ en: "Switzerland", ru: "Швейцарская Конфедерация" }, "ru")).toBe(
      "Швейцарская Конфедерация",
    );
    expect(localized({ en: "Switzerland" }, "ru")).toBe("Швейцария");
    expect(localized({ en: "No such text anywhere" }, "ru")).toBe("No such text anywhere");
  });
});
