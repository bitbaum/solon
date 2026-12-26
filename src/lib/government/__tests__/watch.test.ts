import { describe, expect, it } from "vitest";
import { t, type Process } from "@/lib/config/services/process";
import { factsIn, factsOf, look, pageChanged, PAGE_CHANGED, states } from "../watch";
import { readable } from "../watch-page";
import { processById } from "../governments";

describe("the facts in a text", () => {
  it.each([
    ["Pass: Fr. 140, Kinder Fr. 60.", ["fr 140", "fr 60"]],
    ["höchstens Fr. 1'500 oder CHF 7,65 am Tag", ["fr 1500", "fr 7.65"]],
    ["innert 14 Tagen, spätestens in drei Monaten", ["14 tag", "3 monat"]],
    ["bis 10. Februar 2027 und jedes Jahr am 31. März", ["10. februar 2027", "31. märz"]],
    ["80 % des Lohns", ["80 %"]],
    ["Rufen Sie 142 an, Raum 14", []],
  ])("%s", (text, facts) => {
    expect(factsIn(text)).toEqual(facts);
  });
});

describe("a page states a fact however it writes it", () => {
  const page = (html: string) => readable(`<html><body>${html}</body></html>`, "text/html");
  it.each([
    ["<td>CHF&nbsp;140.00</td>", "fr 140"],
    ["<td>1&#8217;500.– Franken</td>", "fr 1500"],
    ["<th>Fr.</th><td>140</td>", "fr 140"],
    ["innerhalb von vierzehn Tagen, 14 Kalendertagen", "14 tag"],
    ["innert drei <b>Monaten</b>", "3 monat"],
    ["alle zwei Jahre", "2 jahr"],
    ["vom 1. bis 31.03.2027", "31. märz 2027"],
    ["am 31. März 2027", "31. märz 2027"],
    ["80 Prozent", "80 %"],
  ])("%s: %s", (html, fact) => {
    expect(states(page(html), fact)).toBe(true);
  });
  it("reads what a page sends only in its scripts, but no bare number there", () => {
    const sent = page(String.raw`<script>{"a":"Preis: CHF\u00a0140.\u003cbr>","v":65}</script>`);
    expect(states(sent, "fr 140")).toBe(true);
    expect(states(sent, "fr 65")).toBe(false);
  });
  it.each([
    ["CHF 1140", "fr 140"],
    ["CHF 1400", "fr 140"],
    ["Zimmer 5, Fr. 15", "fr 5"],
    ["114 Tage", "14 tag"],
    ["31. März 2026", "31. märz 2027"],
  ])("%s: not %s", (html, fact) => {
    expect(states(page(html), fact)).toBe(false);
  });
});

const dealing: Process = {
  id: "zz",
  topic: "everyday",
  title: t("Test", "Test"),
  office: "Amt",
  offices: [],
  body: t("CHF 140 within 14 days.", "Fr. 140 innert 14 Tagen."),
  steps: [],
  links: [{ label: t("x", "x"), url: "https://amt.example/a" }],
  source: "https://amt.example/a",
};
const says = (text: string) => ({ text: readable(text) });
const first = look(dealing, [says("Fr. 140, 14 Tage")]);

describe("what a second reading finds", () => {
  it("watches what a page was seen to say, and nothing it never said", () => {
    expect(first).toEqual({ holds: ["14 tag", "fr 140"] });
    expect(look(dealing, [says("Fr. 140")])).toEqual({ holds: ["fr 140"] });
  });

  it("notices a new price, and is content again once the page or the text is right", () => {
    const later = look(dealing, [says("Fr. 150, 14 Tage. Neu im Haus!")], first);
    expect(later.lost).toEqual(["fr 140"]);
    expect(pageChanged(dealing, { zz: later })).toBe(true);
    expect(look(dealing, [says("Fr. 140, 14 Tage")], later)).toEqual(first);
    const corrected = { ...dealing, body: t("CHF 150", "Fr. 150 innert 14 Tagen.") };
    expect(pageChanged(corrected, { zz: later })).toBe(false);
  });

  it("concludes nothing from a page it could not read, and forgets nothing", () => {
    expect(look(dealing, ["unread"], first)).toEqual(first);
    const later = look(dealing, [says("Fr. 150, 14 Tage")], first);
    expect(look(dealing, ["unread"], later)).toEqual(later);
  });

  it("notices a page that is gone", () => {
    const gone = look(dealing, ["gone"], { holds: [] });
    expect(gone.gone).toEqual(["https://amt.example/a"]);
    expect(pageChanged(dealing, { zz: gone })).toBe(true);
  });
});

it("reads real dealings, and says nothing of one never looked at", () => {
  expect(factsOf(processById("li-passport")!)).toEqual(
    expect.arrayContaining(["fr 140", "fr 65", "10 jahr"]),
  );
  expect(pageChanged(dealing, {})).toBe(false);
  expect(PAGE_CHANGED.de).toBeTruthy();
});
