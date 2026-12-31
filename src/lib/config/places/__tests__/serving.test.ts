import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { matterAsked, servingAnswer, servingAt, servingSources } from "@/lib/assistant/serving";
import { contestView } from "@/lib/places/contest-view";
import { governmentAbout, governmentOf } from "@/lib/government/governments";
import { NEUTRAL_COPY_TERMS } from "../neutral-terms";
import { SERVING, servingByKey, servingFor } from "../serving";
import { TOWNS } from "../towns";

const texts = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(texts)
      : [];

describe("a place two authorities claim", () => {
  it.each(SERVING)("$key: every side is there, warned about and reachable", (serving) => {
    expect(serving.sides.length).toBeGreaterThan(1);
    expect(contestView(serving.contest, "en")).not.toBeNull();
    for (const side of serving.sides) {
      expect(side.risks.length, side.key).toBeGreaterThan(0);
      expect(side.contacts.length, side.key).toBeGreaterThan(0);
      for (const offer of Object.values(side.offers))
        expect(offer.sources.length, side.key).toBeGreaterThan(0);
      for (const key of Object.keys(side.offers)) expect(serving.matters).toContain(key);
    }
  });

  it("says nothing in words that take a side", () => {
    const said = texts(SERVING.map(({ sides }) => sides)).filter((s) => !s.startsWith("http"));
    for (const terms of Object.values(NEUTRAL_COPY_TERMS))
      for (const term of terms)
        for (const text of said) expect(text.toLowerCase()).not.toContain(term.toLowerCase());
  });

  it("answers a passport question from both sides, with what asking can cost", () => {
    const serving = servingAt("/yalta")!;
    expect(servingAt("/places/ukraine/avtonomna-respublika-krym/yalta")).toBe(serving);
    expect(matterAsked(serving, "Мне нужен паспорт")).toBe("identity");
    expect(matterAsked(serving, "my baby was born, I need a birth certificate")).toBe("birth");
    expect(matterAsked(serving, "What is the weather?")).toBeNull();
    const { text, cards } = servingAnswer(serving, "identity", "/yalta", "en", {
      matter: () => "Passport",
      careful: "CAREFUL",
      unread: "UNREAD",
    });
    expect(text).toContain("**Russia:**");
    expect(text).toContain("**Ukraine:**");
    expect(text).toContain("CAREFUL");
    expect(cards[0]!.href).toBe("/yalta#matter-identity");
    expect(servingSources(serving, "/yalta").every((s) => s.text.length <= 1200)).toBe(true);
  });

  it("does not answer from Zürich where Zürich is not meant", () => {
    expect(governmentAbout("/yalta", "I need food")).toBeNull();
    expect(governmentAbout("/yalta/for/papers", "I need food")).toBeNull();
    expect(governmentAbout("/places/world/georgia", "I need food")).toBeNull();
    expect(governmentAbout("/yalta", "How do I register in Zürich?")).toBe(governmentOf("zurich"));
    expect(governmentAbout("/law", "I need food")).toBe(governmentOf("zurich"));
  });
});

describe("short addresses", () => {
  it("take no word a page of the site already uses", () => {
    const pages = readdirSync(join(process.cwd(), "src/app/[locale]"));
    for (const { slug } of TOWNS) {
      expect(pages).not.toContain(slug);
      expect(existsSync(join(process.cwd(), "public", slug))).toBe(false);
    }
  });
  it("lead to a government or to everyone who claims the town", () => {
    for (const town of TOWNS)
      expect(
        "serving" in town ? servingByKey(town.serving) : governmentOf(town.government),
      ).not.toBeNull();
    expect(servingFor("south-ossetia/tskhinval")?.key).toBe("south-ossetia");
    expect(servingFor("switzerland/zurich")).toBeNull();
  });
});
