import { describe, expect, it } from "vitest";
import {
  CANNABIS_ASSESSMENTS,
  CANNABIS_ENFORCEMENT,
} from "@/lib/config/statistics/assessments-cannabis";
import { RUBRICS } from "@/lib/config/statistics/rubrics";
import type { AssessmentRow } from "@/lib/statistics/read";
import {
  curatedRecordSchema,
  type AssessmentBody,
  type EnforcementBody,
} from "@/lib/statistics/records";
import { lawTopicsView, type EnforcementRow } from "../compare-law";
import type { CompareColumn } from "../compare-view";

/** Our ids for the places the records name, by their code. */
const ID: Record<string, string> = {
  CH: "id-ch",
  "1": "id-zh-canton",
  "261": "id-zh-city",
  LI: "id-li",
  "7001": "id-vaduz",
  MC: "id-mc",
};

const column = (slugPath: string, chain: [string, string][]): CompareColumn =>
  ({
    slugPath,
    name: chain.at(-1)![1],
    chain: chain.map(([id, name], i) => ({
      id,
      name,
      levelName: "",
      slugPath: i === chain.length - 1 ? slugPath : `${slugPath}/up-${i}`,
    })),
  }) as unknown as CompareColumn;

const zurich = column("switzerland/zurich/bezirk-zurich/zurich", [
  ["id-ch", "Switzerland"],
  ["id-zh-canton", "Zürich (canton)"],
  ["id-zh-city", "Zürich"],
]);
const vaduz = column("liechtenstein/oberland/vaduz", [
  ["id-li", "Liechtenstein"],
  ["id-vaduz", "Vaduz"],
]);
const monaco = column("world/monaco", [["id-mc", "Monaco"]]);
const bern = column("switzerland/bern", [
  ["id-ch", "Switzerland"],
  ["id-be", "Bern"],
]);

const codings: AssessmentRow[] = CANNABIS_ASSESSMENTS.map((input) => {
  const r = curatedRecordSchema.parse(input);
  const body = r.body as AssessmentBody;
  return {
    recordKey: r.key,
    jurisdictionId: ID[body.place.value]!,
    placeCode: body.place.value,
    placeName: body.place.value,
    body,
    status: "awaiting_review",
    provisions: body.provisions.map((p) => ({
      label: p.label,
      actId: null,
      provision: p.provision,
    })),
  };
});
const enforcement: EnforcementRow[] = CANNABIS_ENFORCEMENT.map((input) => {
  const r = curatedRecordSchema.parse(input);
  const body = r.body as EnforcementBody;
  return { recordKey: r.key, jurisdictionId: ID[body.place.value]!, body };
});

const view = (columns: CompareColumn[]) =>
  lawTopicsView({
    columns,
    rubrics: RUBRICS,
    codings,
    links: new Map(),
    enforcement,
    wanted: new Map([["personal.cannabis_use", "counts of the offence"]]),
    locale: "en",
  });

describe("the law, topic by topic, for the places compared", () => {
  const [topic] = view([zurich, vaduz, monaco]);

  it("answers each place from its own law or the law of the place it lies in", () => {
    expect(topic!.key).toBe("personal.cannabis_use");
    const [zh, li, mc] = topic!.cells;
    expect(zh!.coding).toMatchObject({ value: 1, via: "Switzerland" });
    expect(li!.coding).toMatchObject({ value: 2, via: "Liechtenstein" });
    expect(mc!.coding).toMatchObject({ value: 3, via: null, confidence: "medium" });
  });

  it("orders the places from the end that leaves the most to the person, by the scale, not a score", () => {
    expect(topic!.freer).toBe("lower");
    expect(topic!.order!.map((o) => [o.name, o.rank])).toEqual([
      ["Zürich", 1],
      ["Vaduz", 2],
      ["Monaco", 3],
    ]);
  });

  it("keeps enforcement apart, attached by the act the coding was read from", () => {
    const [zh, li, mc] = topic!.cells;
    expect(zh!.enforcement.map((e) => e.recordKey)).toEqual([
      "enforcement:ch-zh:narcotics-consumption-trend",
      "enforcement:ch-zh-city:zurican-trial",
      "enforcement:ch-zh-city:cannabis-fixed-fines",
    ]);
    expect(zh!.enforcement[0]!.via).toBe("Zürich (canton)");
    expect(li!.enforcement).toHaveLength(1);
    expect(mc!.enforcement[0]).toMatchObject({ confidence: "low", via: null });
    // Every statement carries who made it, for when, and a page to check.
    for (const e of [...zh!.enforcement, ...li!.enforcement, ...mc!.enforcement]) {
      expect(e.statedBy).not.toBe("");
      expect(e.from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.sources.length).toBeGreaterThan(0);
    }
  });

  it("never lets enforcement move a place on the scale", () => {
    const without = lawTopicsView({
      columns: [zurich, vaduz, monaco],
      rubrics: RUBRICS,
      codings,
      links: new Map(),
      enforcement: [],
      wanted: new Map(),
      locale: "en",
    })[0]!;
    expect(without.order).toEqual(topic!.order);
    expect(without.cells.map((c) => c.coding?.value)).toEqual(
      topic!.cells.map((c) => c.coding?.value),
    );
  });

  it("does not hand a city's figures to another place of the same country", () => {
    const [cannabis] = view([bern, monaco]);
    expect(cannabis!.cells[0]!.coding?.value).toBe(1);
    expect(cannabis!.cells[0]!.enforcement).toEqual([]);
  });

  it("attaches a statement only to the topic whose law it is about", () => {
    const national = (key: string, act: EnforcementBody["act"]): EnforcementRow => ({
      ...enforcement[1]!,
      recordKey: key,
      jurisdictionId: "id-ch",
      body: { ...enforcement[1]!.body, act },
    });
    const [cannabis] = lawTopicsView({
      columns: [bern],
      rubrics: RUBRICS,
      codings,
      links: new Map(),
      enforcement: [
        national("about-narcotics", {
          authority: "ch",
          scheme: "systematic_number",
          value: "812.121",
        }),
        national("about-something-else", {
          authority: "ch",
          scheme: "systematic_number",
          value: "999",
        }),
      ],
      wanted: new Map(),
      locale: "en",
    });
    expect(cannabis!.cells[0]!.enforcement.map((e) => e.recordKey)).toEqual(["about-narcotics"]);
  });

  it("shows a topic only where a place compared has a coding", () => {
    expect(view([column("world/narnia", [["id-narnia", "Narnia"]])])).toEqual([]);
  });
});
