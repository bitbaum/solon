import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/client", () => ({ db: {} }));
import type { BriefFact } from "@/lib/statistics/brief";
import { gather } from "@/lib/statistics/research";
import { conversation } from "../answer";
import { mayRead, pageKind, PAGE_TEXT_CHARS, textPieces, withoutLocale } from "../page";
import { factSources, pageSources, siteHref, subjectOf } from "../page-facts";
import { changeRoutes, findPages, nearest } from "../tools";

describe("the page a reader asks about", () => {
  it("is never read where it is the reader's own", async () => {
    for (const path of [
      "/account",
      "/dashboard/voting",
      "/manage/money",
      "/orgs/zurich/members/1",
      "/propose",
      "/law/ch-101/amend",
      "/law/amendments/7/letter",
    ]) {
      expect(mayRead(path), path).toBe(false);
      // The server refuses the text too, whatever the browser sent.
      expect(await pageSources({ path, search: "", text: "secret" }), path).toEqual([]);
    }
    for (const path of ["/", "/law/ch-101", "/law/amendments", "/places/ch/zuerich", "/statistics"])
      expect(mayRead(path), path).toBe(true);
  });

  it("has an address without its language, and questions that fit it", () => {
    expect(withoutLocale("/de/statistics/why")).toBe("/statistics/why");
    expect(withoutLocale("/de")).toBe("/");
    expect(withoutLocale("/law/de-1")).toBe("/law/de-1");
    expect(pageKind("/statistics/crime-homicide-rate")).toBe("data");
    expect(pageKind("/law/ch-101")).toBe("page");
    expect(pageKind("/account")).toBe("site");
  });

  it("is cut into pieces short enough to cite, losing no line", () => {
    const lines = Array.from({ length: 60 }, (_, i) => `Line ${i} says something of its own`);
    const pieces = textPieces(lines.join("\n\n"));
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.join(" | ")).toBe(lines.join(" | "));
    expect(textPieces("x".repeat(PAGE_TEXT_CHARS * 2)).join("").length).toBeLessThanOrEqual(
      PAGE_TEXT_CHARS,
    );
  });

  it("names its statistic, theme, method or topic by its address alone", () => {
    expect(subjectOf("/statistics/crime-homicide-rate", "?p=CH&p=EE&from=2010")).toEqual({
      kind: "metric",
      metric: "crime.homicide.rate",
      places: ["CH", "EE"],
      from: "2010",
      to: undefined,
    });
    expect(subjectOf("/statistics/dimension/governance", "?x=a")).toMatchObject({
      kind: "dimension",
      dimension: "governance",
      x: "a",
    });
    expect(subjectOf("/statistics/event/some-vote", "")).toBeNull();
    expect(subjectOf("/statistics/%E0%A4%A", "")).toBeNull();
    expect(subjectOf("/law/ch-101", "")).toBeNull();
  });

  it("gives what the measure is and its cautions first when 200 places do not fit", () => {
    const facts = [
      ...Array.from({ length: 900 }, (_, i) => ({
        id: `F${i + 1}`,
        kind: "latest" as const,
        params: { place: `Place ${i}`, year: 2024, value: `${i}` },
      })),
      { id: "F901", kind: "caution" as const, params: { note: "year_spread" } },
    ] as BriefFact[];
    const sources = factSources(facts, "/statistics/x");
    expect(sources[0]!.text).toMatch(/^Caution/);
    expect(sources.length).toBeLessThan(900);
    expect(sources[1]!.href).toBe("/statistics/x");
  });

  it("is opened in the reader's language: links lose Solon's own host, others keep theirs", () => {
    expect(siteHref("https://solon.orangecat.ch/law/x")).toBe("/law/x");
    expect(siteHref("https://example.org/a")).toBe("https://example.org/a");
  });
});

describe("what it can find and remember", () => {
  it("finds the page where a thing is done", () => {
    expect(findPages("start a new organization").map((p) => p.href)).toContain("/orgs/new");
    expect(findPages("??")).toEqual([]);
  });

  it("knows the official ways to change a place's law: the city's, then the country's, with the provision", () => {
    const zurich = changeRoutes("Zürich", "de");
    expect(zurich[0]!.text).toContain("Zürich (city)");
    expect(zurich.map((r) => r.text).join()).toContain("Confederation");
    expect(
      zurich.find((r) => /law of Zürich: Kantonale Volksinitiative/.test(r.text))!.text,
    ).toMatch(/Signatures: 6000\. .*6 months/);
    expect(changeRoutes("Zug", "de")[0]!.text).toContain("Signatures: 2000.");
    expect(changeRoutes("Lugano", "it")[0]!.text).toMatch(/Signatures: 7000\..*100 days/);
    for (const r of zurich) expect(r.href).toMatch(/^https:/);
    const narva = changeRoutes("Narva", "en");
    expect(narva[0]!.text).toMatch(/Narva: Residents' initiative.*Signatures: 1% of.*§ 32/);
    expect(changeRoutes("Atlantis", "en")).toEqual([]);
  });

  it("shows the sources nearest the question when no answer passed", () => {
    const sources = ["Austria, 2024: 9.5%.", "Bulgaria: 5.4%.", "Switzerland, 2024: 2.2%."].map(
      (text) => ({ text }),
    );
    expect(nearest(sources, "Why is Switzerland so low?", 1)).toEqual([sources[2]]);
    expect(nearest(sources, "??", 2)).toEqual(sources.slice(0, 2));
  });

  it("reads the conversation without the old answers' source numbers", () => {
    const said = conversation([
      { role: "user", content: "Is it 22%?" },
      { role: "assistant", content: "Yes [F2,F3]." },
    ]);
    expect(said).toContain("You: Yes.");
    expect(conversation([])).toBeUndefined();
  });

  it("numbers the page's facts first, and goes on from there", async () => {
    let round = 0;
    const seen: string[] = [];
    const run = await gather({
      question: "Q?",
      web: false,
      known: [{ text: "On the page: 22%", href: "/x" }],
      tools: { specs: [], run: async () => ({ summary: "1", sources: [{ text: "Found" }] }) },
      call: async ({ messages }) => {
        seen.push(String(messages[0]!.content));
        return {
          text: "",
          toolCalls: round++ ? [] : [{ id: "1", name: "find_page", args: "{}" }],
        };
      },
    });
    expect(run.sources).toEqual([
      { id: "F1", text: "On the page: 22%", href: "/x" },
      { id: "F2", text: "Found" },
    ]);
    expect(seen[0]).toContain("[F1] On the page: 22%");
  });
});

describe("an answer whose sources are cards", () => {
  it("drops the marks of the cards and keeps the others", async () => {
    const { withoutMarks } = await import("@/components/assistant/assistant-transport");
    const ids = new Set(["F1", "F2"]);
    expect(withoutMarks("Yes [F1]. Take the course [F2,F9]. The law says so [F3].", ids)).toBe(
      "Yes. Take the course [F9]. The law says so [F3].",
    );
  });
});
