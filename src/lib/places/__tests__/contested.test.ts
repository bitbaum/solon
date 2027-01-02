import { describe, expect, it } from "vitest";
import { CONTEST_TOPICS, CONTESTS } from "@/lib/config/places/contested";
import { placesConfig } from "@/lib/config/places";
import { NEUTRAL_COPY_TERMS } from "@/lib/config/places/neutral-terms";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { WORLD } from "@/lib/config/world";
import { locales } from "@/i18n/routing";
import { contestProblems, contestSchema, type ContestInput } from "../contested";
import {
  claimedRegions,
  contestNote,
  contestNoteForUnit,
  contestSlugForPack,
  contestSummaries,
  contestView,
} from "../contest-view";

const contest = (input: ContestInput) => contestSchema.parse(input);
const ev = { publisher: "p", url: "https://example.org/a", read: "2026-11-10" };
const quote = (lang = "en") => ({
  text: "words",
  lang,
  ...(lang === "en" ? {} : { translation: { en: "words" } }),
  evidence: [ev],
});

describe("the contested places as configured", () => {
  it("name only places the world list says another state claims, and sides it holds", () => {
    for (const c of CONTESTS.filter((c) => !c.area)) {
      const region = WORLD.find((w) => w.slug === c.place);
      expect(region?.claimedBy, c.place).toBeTruthy();
      for (const side of c.sides.filter((s) => s.place)) {
        expect(
          WORLD.some((w) => w.slug === side.place),
          `${c.place}: ${side.place}`,
        ).toBe(true);
      }
    }
  });

  it("quote what every side not stated by the world list rests on", () => {
    for (const side of CONTESTS.flatMap((c) => c.sides)) {
      if (side.place || side.names) expect(side.basis.length, side.key).toBeGreaterThan(0);
    }
  });

  it("name law authorities the register knows", () => {
    const keys = new Set(LAW_AUTHORITIES.map((a) => a.key));
    for (const side of CONTESTS.flatMap((c) => c.sides)) {
      if (side.lawAuthority) expect(keys.has(side.lawAuthority), side.lawAuthority).toBe(true);
    }
  });

  it("ask every question in every language the site speaks", () => {
    for (const topic of CONTEST_TOPICS) {
      for (const locale of locales) {
        expect(topic.label[locale], `${topic.key} ${locale}`).toBeTruthy();
        expect(topic.question[locale], `${topic.key} ${locale}`).toBeTruthy();
      }
    }
  });

  it("give land two packs claim a slug of its own, its sides countries that have packs", () => {
    for (const c of CONTESTS.filter((c) => c.area)) {
      expect(
        WORLD.some((w) => w.slug === c.place),
        c.place,
      ).toBe(false);
      for (const side of c.sides) {
        expect(
          placesConfig.packs.some((p) => p.region === side.country),
          `${c.place} ${side.key}`,
        ).toBe(true);
        expect(
          placesConfig.identifierSchemes.some((s) => s.key === side.unit?.scheme),
          `${c.place} ${side.key}`,
        ).toBe(true);
      }
      for (const locale of locales)
        expect(c.area?.names[locale], `${c.place} ${locale}`).toBeTruthy();
    }
  });

  it("take no side in Solon's own words (quotations are the sources' words)", () => {
    const own = [
      ...CONTEST_TOPICS.flatMap((t) => [t.label, t.question]),
      ...CONTESTS.flatMap((c) => (c.open ? [c.open] : [])),
      ...CONTESTS.flatMap((c) => (c.area ? [c.area.names] : [])),
      ...CONTESTS.flatMap((c) => c.scenarios.flatMap((x) => [x.name, x.status])),
    ];
    const hits = own.flatMap((text) =>
      Object.entries(text).flatMap(([locale, words]) =>
        (NEUTRAL_COPY_TERMS[locale] ?? [])
          .filter((term) => words.toLowerCase().includes(term.toLowerCase()))
          .map((term) => `${locale}: "${term}"`),
      ),
    );
    expect(hits).toEqual([]);
  });

  it("quote without the page's soft hyphens, so a quote reads as the text and not its typesetting", () => {
    for (const p of CONTESTS.flatMap((c) => [
      ...c.provisions,
      ...c.scenarios.flatMap((x) => x.provisions),
    ])) {
      expect(p.quote.text.includes("­"), p.label).toBe(false);
      for (const e of p.quote.evidence) {
        for (const word of e.expect) expect(word.includes("­"), word).toBe(false);
      }
    }
  });
});

describe("a scenario", () => {
  const so = CONTESTS.find((c) => c.place === "south-ossetia")!;

  it("is never a side: it has no column, and its section says why it is a what-if", () => {
    const view = contestView("south-ossetia", "en")!;
    expect(view.sides.map((s) => s.key)).toEqual(["rso", "georgia"]);
    expect(view.scenarios.map((x) => x.name)).toEqual([
      "South Ossetia as a subject of the Russian Federation",
    ]);
    const scenario = view.scenarios[0]!;
    expect(scenario.status).toMatch(/No law read here makes South Ossetia a subject/);
    expect(scenario.status).toMatch(/what-if/);
    // The comparison's count is of the two sides' words, whatever a scenario adds.
    expect(view.compared).toBe(CONTEST_TOPICS.length);
    expect(view.rows.every((r) => r.cells.length === 2)).toBe(true);
  });

  it("reads the statutes beneath the constitutions, and a tax code's own articles, not a summary", () => {
    const view = contestView("south-ossetia", "en")!;
    const labels = (topic: string) =>
      view.rows.find((r) => r.key === topic)!.cells.map((c) => c.provisions.map((p) => p.label));
    for (const topic of ["citizenship", "defence", "public_service"]) {
      for (const side of labels(topic)) expect(side.some((l) => /Law|Code/.test(l))).toBe(true);
    }
    const quoted = [
      ...view.rows.flatMap((r) => r.cells.flatMap((c) => c.provisions)),
      ...view.scenarios.flatMap((x) => x.rows.flatMap((r) => r.provisions)),
    ];
    expect(quoted.filter((p) => /summary/i.test(p.label))).toEqual([]);
  });

  it("asks a question marked so only of a place where a text on it was read", () => {
    const asked = CONTESTS.map((c) => contestView(c.place, "en")!).filter((v) =>
      v.rows.some((r) => r.key === "public_service"),
    );
    expect(asked.map((v) => v.slug)).toEqual(["south-ossetia"]);
    const other = contestView(CONTESTS.find((c) => c.area)!.place, "en")!;
    expect(other.topics).toBe(CONTEST_TOPICS.length - 1);
    expect(other.rows).toHaveLength(other.topics);
  });

  it("answers the same questions, each from a page that was read, in the reader's language", () => {
    const view = contestView("south-ossetia", "de")!;
    const scenario = view.scenarios[0]!;
    expect(scenario.name).toBe("Südossetien als Subjekt der Russischen Föderation");
    expect(scenario.rows.map((r) => r.key)).toEqual(CONTEST_TOPICS.map((t) => t.key));
    for (const row of scenario.rows) {
      expect(row.provisions.length, row.key).toBeGreaterThan(0);
      for (const p of row.provisions) {
        expect(p.quote.translation?.en, p.label).toBeTruthy();
        for (const e of p.quote.evidence) {
          expect(e.expect.length, p.label).toBeGreaterThan(0);
          expect(["2026-12-29", "2027-01-02"], p.label).toContain(e.read);
        }
      }
    }
    // Federal texts and one republic's own, each named as what it is.
    const labels = scenario.rows.flatMap((r) => r.provisions.map((p) => p.label));
    expect(labels.some((l) => l.startsWith("Constitution of the Russian Federation"))).toBe(true);
    expect(labels.some((l) => l.startsWith("Constitution of the Republic of North Ossetia"))).toBe(
      true,
    );
    // What binds the two today is a treaty between states, and is labelled so.
    for (const l of labels.filter((x) => x.includes("Treaty"))) {
      expect(l).toMatch(/^In force today, between two states/);
    }
  });

  it("rests on words that show no law makes it so, and where the question comes from", () => {
    const basis = so.scenarios[0]!.basis;
    expect(basis.map((b) => b.label)).toEqual([
      "Constitution of the Russian Federation, Art. 65 part 1 (the republics)",
      "Treaty between the Republic of South Ossetia and the Russian Federation on alliance and integration (18 March 2015), preamble",
      "Decree of the President of the Republic of South Ossetia of 13 May 2022",
      "Decree No. 315 of the President of the Republic of South Ossetia of 30 May 2022, point 3",
      "Statement of the delegation of the Republic of South Ossetia on its consultations with Russia (21 June 2022)",
      "Statement of the President of the Republic of South Ossetia of 26 September 2022",
    ]);
    // The decree that called the referendum is never shown without the one that suspended it.
    expect(basis[3]!.quote.text).toContain("приостановить действие Указа");
    for (const [locale, words] of Object.entries(so.scenarios[0]!.status)) {
      expect(words, locale).toMatch(/30(\.| May| mai| maggio| мая)/);
    }
    // The list of republics is quoted whole, and the place is not in it.
    expect(basis[0]!.quote.text).toContain("Республика Северная Осетия - Алания");
    expect(basis[0]!.quote.text).not.toContain("Южная Осетия");
  });

  it("is refused when it takes a side's key, an unknown question or an untranslated quote", () => {
    const scenario = so.scenarios[0]!;
    const broken = contest({
      place: "x",
      sides: [
        { key: "a", role: "governs" as const, lawAuthority: "aa" },
        { key: "b", role: "claims" as const, lawAuthority: null },
      ],
      scenarios: [
        {
          ...scenario,
          key: "a",
          provisions: [
            { ...scenario.provisions[0]!, topic: "weather" },
            {
              ...scenario.provisions[0]!,
              label: "Untranslated",
              quote: { ...scenario.provisions[0]!.quote, translation: undefined },
            },
          ],
        },
      ],
    });
    const problems = contestProblems(CONTEST_TOPICS, [broken]).join("\n");
    expect(problems).toMatch(/a scenario is not a side/);
    expect(problems).toMatch(/topic "weather" does not exist/);
    expect(problems).toMatch(/"Untranslated" is quoted without an English translation/);
  });

  it("is absent from every other comparison", () => {
    for (const c of CONTESTS.filter((x) => x.place !== "south-ossetia")) {
      expect(c.scenarios, c.place).toEqual([]);
    }
  });
});

describe("contestProblems", () => {
  const topics = CONTEST_TOPICS;
  const sides = [
    { key: "a", role: "governs" as const, lawAuthority: "aa" },
    { key: "b", role: "claims" as const, lawAuthority: null },
  ];

  it("passes a sound contest", () => {
    const c = contest({
      place: "x",
      sides,
      provisions: [
        {
          topic: "territory",
          side: "a",
          label: "Art. 1",
          act: { authority: "aa", scheme: "publisher_ref", value: "p:1" },
          provision: "art_1",
          quote: quote("ru"),
        },
      ],
    });
    expect(contestProblems(topics, [c])).toEqual([]);
  });

  it("refuses an unknown question, an unknown side, another authority's act and an untranslated quote", () => {
    const c = contest({
      place: "x",
      sides,
      provisions: [
        { topic: "nope", side: "a", label: "1", act: null, provision: null, quote: quote() },
        { topic: "territory", side: "z", label: "2", act: null, provision: null, quote: quote() },
        {
          topic: "territory",
          side: "b",
          label: "3",
          act: { authority: "aa", scheme: "publisher_ref", value: "p:1" },
          provision: null,
          quote: quote(),
        },
        {
          topic: "territory",
          side: "a",
          label: "4",
          act: null,
          provision: null,
          quote: { text: "слова", lang: "ru", evidence: [ev] },
        },
      ],
    });
    const problems = contestProblems(topics, [c]).join("\n");
    expect(problems).toMatch(/topic "nope"/);
    expect(problems).toMatch(/side "z"/);
    expect(problems).toMatch(/"3" cites an act of "aa"/);
    expect(problems).toMatch(/"4" is quoted without an English translation/);
  });

  it("puts the sides in the order governs, administers, claims, and has one that rules", () => {
    const reversed = contest({ place: "x", sides: [sides[1]!, sides[0]!] });
    expect(contestProblems(topics, [reversed]).join()).toMatch(/governs, administers, claims/);
    const none = contest({ place: "x", sides: [sides[1]!, { ...sides[1]!, key: "c" }] });
    expect(contestProblems(topics, [none]).join()).toMatch(/a side governs or administers/);
  });

  it("holds a place several sides govern by part, each with the words its part rests on", () => {
    const basis = { label: "Agreement, Art. 1", quote: quote() };
    const zone = (key: string) => ({ key, name: { en: key }, definition: basis });
    const layered = contest({
      place: "x",
      zones: [zone("north"), zone("south")],
      sides: [
        {
          key: "a",
          role: "governs",
          lawAuthority: null,
          place: "a",
          zones: ["north"],
          basis: [basis],
        },
        {
          key: "b",
          role: "governs",
          lawAuthority: null,
          place: "b",
          zones: ["south"],
          basis: [basis],
        },
        { key: "c", role: "administers", lawAuthority: null, names: { en: "C" }, basis: [basis] },
      ],
    });
    expect(contestProblems(topics, [layered])).toEqual([]);
    const unsourced = contest({
      place: "x",
      sides: [
        { key: "a", role: "governs", lawAuthority: null, place: "a", zones: ["east"] },
        { key: "b", role: "governs", lawAuthority: null },
      ],
    });
    const problems = contestProblems(topics, [unsourced]).join("\n");
    expect(problems).toMatch(/side "a" is not stated by the world list and quotes no basis/);
    expect(problems).toMatch(/zone "east" does not exist/);
    expect(problems).toMatch(/side "b" shares the place and says neither where nor on what basis/);
  });
});

describe("contestView", () => {
  it("South Ossetia: its own side first, then Georgia, every question quoted for both", () => {
    const view = contestView("south-ossetia", "en")!;
    expect(view.sides.map((s) => [s.name, s.role])).toEqual([
      ["South Ossetia", "governs"],
      ["Georgia", "claims"],
    ]);
    expect(view.sides[0]!.lawAuthority).toBe("rso");
    // Each side links where its page is, not to an address that redirects there.
    expect(view.sides.map((s) => s.href)).toEqual([
      "/places/south-ossetia",
      "/places/world/georgia",
    ]);
    expect(view.compared).toBe(CONTEST_TOPICS.length);
    expect(view.rows.map((r) => r.key)).toEqual(CONTEST_TOPICS.map((t) => t.key));
    expect(view.open).toBeTruthy();
  });

  it("names the sides in the reader's language", () => {
    const view = contestView("south-ossetia", "ru")!;
    expect(view.name).toBe("Южная Осетия");
    expect(view.rows[0]!.label).toBe("Территория");
  });

  it("a claimed place nobody has read yet has its page, every question a gap", () => {
    const unread = claimedRegions().find((r) => !CONTESTS.some((c) => c.place === r.slug))!;
    const view = contestView(unread.slug, "en")!;
    expect(view.compared).toBe(0);
    expect(view.sides.map((s) => s.role)).toEqual(["governs", "claims"]);
    expect(view.rows.every((r) => r.cells.every((c) => c.provisions.length === 0))).toBe(true);
  });

  it("a place no one claims has no comparison", () => {
    expect(contestView("switzerland", "en")).toBeNull();
    expect(contestView("nowhere", "en")).toBeNull();
  });

  it("lists every claimed place once", () => {
    const listed = contestSummaries("en").map((s) => s.slug);
    expect(listed).toEqual([
      ...claimedRegions().map((r) => r.slug),
      ...CONTESTS.filter((c) => c.area).map((c) => c.place),
    ]);
    expect(listed).toContain("south-ossetia");
  });
});

describe("a pack the world list marks as claimed", () => {
  it("is found by its slug when it has no ISO code, and every page of it links its comparison", () => {
    const pack = placesConfig.packs.find((p) => p.key === "south_ossetia")!;
    expect(contestSlugForPack(pack)).toBe("south-ossetia");
    expect(contestNote(contestSlugForPack(pack), "en")).toEqual({
      claimant: { name: "Georgia", href: "/places/world/georgia" },
      href: "/places/contested/south-ossetia",
      layered: false,
    });
  });

  it("is not found for a pack no one claims", () => {
    for (const pack of placesConfig.packs.filter((p) => p.key !== "south_ossetia")) {
      expect(contestSlugForPack(pack), pack.key).toBeNull();
    }
  });
});

describe("a place the sources split by part (shape C)", () => {
  it("the West Bank: two governing sides, each for the areas the Agreement draws, with its basis", () => {
    const view = contestView("west-bank", "en")!;
    expect(view.layered).toBe(true);
    expect(view.claimant.name).toBe(contestView("east-jerusalem", "en")!.claimant.name);
    expect(view.sides.map((s) => [s.key, s.role, s.zones.map((z) => z.name)])).toEqual([
      ["palestine", "governs", ["Area A", "Area B"]],
      ["israel", "governs", ["Area C"]],
    ]);
    expect(view.sides.every((s) => s.basis.length > 0 && s.href)).toBe(true);
    expect(view.zones.map((z) => z.key)).toEqual(["area_a", "area_b", "area_c"]);
    expect(view.described.length).toBeGreaterThan(0);
  });

  it("the Gaza Strip: a side the world list does not hold is named from config and links nowhere", () => {
    const view = contestView("gaza-strip", "de")!;
    const board = view.sides.find((s) => s.role === "administers")!;
    expect(board.name).toMatch(/Board of Peace/);
    expect([board.href, board.slug, board.holder]).toEqual([null, null, null]);
  });

  it("is listed with the state the world list names, and its pages link the comparison", () => {
    const listed = contestSummaries("en");
    // The Gaza Strip's administering side has no law read: nothing is compared yet, and it says so.
    const compared = { "west-bank": 3, "east-jerusalem": 4, "gaza-strip": 0, "golan-heights": 3 };
    for (const [slug, n] of Object.entries(compared)) {
      expect(listed.find((s) => s.slug === slug)?.compared, slug).toBe(n);
      expect(contestNote(slug, "en")?.layered, slug).toBe(true);
    }
  });
});

describe("a side's records", () => {
  it("each side names the place its records are held under, so its budget can be found", () => {
    const view = contestView("south-ossetia", "en")!;
    expect(view.sides.map((s) => [s.slug, s.holder])).toEqual([
      ["south-ossetia", { scheme: "wikidata", value: "Q23427" }],
      ["georgia", { scheme: "iso_3166_1", value: "GE" }],
    ]);
  });
});

describe("land two packs' units each claim", () => {
  const territory = (side: string) => ({
    topic: "territory",
    side,
    label: "Constitution, Art. 1",
    act: null,
    provision: null,
    quote: quote(),
  });
  const side = (key: string, role: "claims" | "governs", country: string, unit: string) => ({
    key,
    role,
    lawAuthority: null,
    country,
    unit: { scheme: unit.startsWith("Q") ? "wikidata" : "iso_3166_2", value: unit },
  });
  const area = (over: Partial<ContestInput> = {}) =>
    contest({
      place: "test-land",
      area: { names: { en: "Test land" } },
      sides: [side("b", "claims", "UA", "UA-43"), side("a", "claims", "RU", "Q1")],
      provisions: [territory("a"), territory("b")],
      ...over,
    });
  const data = (c = area()) => ({ contests: [c], topics: CONTEST_TOPICS, world: WORLD });

  it("passes when every side names its unit, its country and its claim, and none governs", () => {
    expect(contestProblems(CONTEST_TOPICS, [area()])).toEqual([]);
  });

  it("refuses a side that governs, or one that states no claim in its own text", () => {
    const governs = area({
      sides: [side("b", "governs", "UA", "UA-43"), side("a", "claims", "RU", "Q1")],
    });
    expect(contestProblems(CONTEST_TOPICS, [governs]).join()).toMatch(/none is said to govern/);
    const silent = area({ provisions: [territory("a")] });
    expect(contestProblems(CONTEST_TOPICS, [silent]).join()).toMatch(/"b" states no claim/);
  });

  it("lists the claimants alphabetically in the reader's language and opens each unit", () => {
    const view = contestView("test-land", "en", data())!;
    expect(view.area).toBe(true);
    expect(view.name).toBe("Test land");
    const names = view.sides.map((s) => s.name);
    expect(names).toEqual([...names].sort((x, y) => x.localeCompare(y, "en")));
    expect(view.sides.find((s) => s.key === "b")?.href).toBe("/places/by/iso_3166_2/UA-43");
    expect(view.compared).toBe(1);
  });

  it("is on the index, and a unit's page names the other claimant and the comparison", () => {
    expect(contestSummaries("en", data()).map((s) => s.slug)).toContain("test-land");
    const note = contestNoteForUnit(["iso_3166_2:UA-43"], "en", data());
    expect(note?.href).toBe("/places/contested/test-land");
    expect(note?.claimant.href).toBe("/places/by/wikidata/Q1");
    expect(note?.unit).toBe(true);
    expect(contestNoteForUnit(["iso_3166_2:UA-05"], "en", data())).toBeNull();
  });
});
