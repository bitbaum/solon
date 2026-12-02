import { describe, expect, it } from "vitest";
import { slugSegment } from "../slug";

describe("slugSegment", () => {
  it.each([
    ["Zürich", "zurich"],
    ["Weavers' Guild", "weavers-guild"],
    ["Saint-Légier-La Chiésaz", "saint-legier-la-chiesaz"],
    ["Großbärenweiler", "grossbarenweiler"],
    ["Łódź", "lodz"],
    ["Côte d’Ivoire", "cote-d-ivoire"],
    ["’s-Hertogenbosch", "s-hertogenbosch"],
    ["Braine-l’Alleud", "braine-l-alleud"],
    ["Fryslân", "fryslan"],
    ["Færøerne", "faeroerne"],
    ["  Oak   Hollow  ", "oak-hollow"],
  ])("transliterates %s to %s", (name, segment) => {
    expect(slugSegment(name, true)).toBe(segment);
  });

  it.each([
    ["Москва", "ru", "moskva"],
    ["Республика Северная Осетия — Алания", "ru", "respublika-severnaia-osetiia-alaniia"],
    ["Вінницька область", "uk", "vinnytska-oblast"],
    ["Київ", "uk", "kyiv"],
    ["Об'єднана громада", "uk", "obiednana-hromada"],
    ["Гомельская вобласць", "be", "homielskaia-voblasts"],
    ["Брэсцкая вобласць", "be", "brestskaia-voblasts"],
    ["서울특별시", "ko", "seoulteukbyeolsi"],
    ["평안남도", "ko", "pyeongannamdo"],
  ])("transliterates %s (%s) to %s", (name, language, segment) => {
    expect(slugSegment(name, true, language)).toBe(segment);
  });

  it("gives up on a script it does not transliterate, so the caller falls back", () => {
    expect(slugSegment("東京都", true)).toBeNull();
    expect(slugSegment("!!!", true)).toBeNull();
  });

  it("keeps letters as they are when the pack does not transliterate", () => {
    expect(slugSegment("Москва Сити", false)).toBe("москва-сити");
  });
});
