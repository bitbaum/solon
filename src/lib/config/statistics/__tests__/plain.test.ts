import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { PLAIN } from "../plain";

const LOCALES = ["en", "de", "fr", "it", "ru"] as const;

describe("every statistic in plain words", () => {
  const statistics = placesConfig.metrics.filter((m) => m.statistic).map((m) => m.key);

  it("says what it means and what to be careful with, in every language", () => {
    for (const key of statistics) {
      for (const field of ["plain", "careful"] as const) {
        for (const locale of LOCALES) {
          expect(PLAIN[key]?.[field]?.[locale]?.trim(), `${key} ${field} ${locale}`).toBeTruthy();
        }
      }
    }
  });

  it("names no statistic that does not exist, and writes German the Swiss way", () => {
    for (const key of Object.keys(PLAIN)) expect(statistics).toContain(key);
    for (const words of Object.values(PLAIN)) {
      expect(words.plain.de).not.toContain("ß");
      expect(words.careful.de).not.toContain("ß");
    }
  });
});
