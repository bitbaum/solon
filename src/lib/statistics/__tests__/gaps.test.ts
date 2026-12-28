import { describe, expect, it } from "vitest";
import { GAPS } from "@/lib/config/statistics/gaps";
import { countryOf } from "@/lib/config/world/countries";
import { buildGapsBrief } from "../gaps-brief";
import { checkExplanation } from "../explain";
import { gapPlaceName, solonPlaceIds } from "../gap-places";
import {
  defineGaps,
  findTopic,
  gapsAt,
  gapsOf,
  officeFor,
  placeId,
  topicHref,
  topicSlug,
} from "../gaps";

const topic = {
  key: "t.x",
  label: { en: "T" },
  question: { en: "Q?" },
  purposes: [{ en: "P" }],
  variants: [
    { key: "a", label: { en: "A" } },
    { key: "b", label: { en: "B" } },
  ],
  cautions: [{ en: "C" }],
  risks: [],
  companions: [],
  author: "x",
};
const ev = { publisher: "P", url: "https://example.org/p", read: "2026-11-10", expect: ["words"] };
const line = (place: string, variant: string, status: string, extra = {}) => ({
  topic: "t.x",
  place: { scheme: "iso_3166_1", value: place },
  variant,
  status,
  publisher: "O",
  summary: { en: "S" },
  evidence: [ev],
  ...extra,
});

describe("defining gaps", () => {
  it("refuses a line for an unknown topic or variant, and one covered twice", () => {
    expect(() =>
      defineGaps({
        topics: [topic],
        coverage: [{ ...line("DK", "a", "published"), topic: "nope" }],
      }),
    ).toThrow(/unknown topic/);
    expect(() =>
      defineGaps({ topics: [topic], coverage: [line("DK", "zzz", "published")] }),
    ).toThrow(/not a variant/);
    expect(() =>
      defineGaps({
        topics: [topic],
        coverage: [line("DK", "a", "published"), line("DK", "a", "restricted")],
      }),
    ).toThrow(/covered twice/);
  });

  it("makes a bar in law quote the law, and every cited page name its words or say a program cannot read it", () => {
    expect(() =>
      defineGaps({ topics: [topic], coverage: [line("FR", "a", "barred_by_law")] }),
    ).toThrow(/quote the law/);
    expect(() =>
      defineGaps({
        topics: [topic],
        coverage: [line("DK", "a", "published", { evidence: [{ ...ev, expect: [] }] })],
      }),
    ).toThrow(/must name the words/);
    expect(
      defineGaps({
        topics: [topic],
        coverage: [
          line("DK", "a", "published", { evidence: [{ ...ev, expect: [], unchecked: true }] }),
        ],
      }).coverage,
    ).toHaveLength(1);
  });
});

describe("where the gaps are", () => {
  const cov = defineGaps({
    topics: [topic],
    coverage: [
      line("DK", "a", "published"),
      line("SE", "a", "published"),
      line("FR", "a", "barred_by_law", { frame: { en: "the law" } }),
      line("DE", "b", "not_collected"),
    ],
  }).coverage;

  it("lists, for a variant someone publishes, the places that do not, with who does", () => {
    expect(gapsOf("t.x", cov)).toEqual([
      { variant: "a", place: "FR", status: "barred_by_law", publishedElsewhere: ["DK", "SE"] },
    ]);
  });

  it("does not call a variant nobody publishes a gap between places", () => {
    expect(gapsOf("t.x", cov).some((g) => g.variant === "b")).toBe(false);
  });
});

describe("the shipped registry", () => {
  it("names real countries, and every line says what it rests on", () => {
    for (const c of GAPS.coverage) {
      // An ISO code is a real country; any other id must be one a country pack names.
      const id = placeId(c.place);
      if (c.place.scheme === "iso_3166_1") expect(countryOf(c.place.value), id).toBeDefined();
      else expect(gapPlaceName(id, "en"), id).not.toBe(id);
      expect(c.evidence.length).toBeGreaterThan(0);
    }
  });

  it("gives every measure a place lacks a reason, a country that has it, a proposal and an office to ask", () => {
    const lacking = new Set(
      GAPS.coverage.filter((c) => c.status !== "published").map((c) => placeId(c.place)),
    );
    expect(lacking).toContain("LI");
    for (const { topic: t, line: l, published } of [...lacking].flatMap((p) => gapsAt(p, GAPS))) {
      const id = `${placeId(l.place)} ${t.key}`;
      expect(t.purposes.length, id).toBeGreaterThan(0);
      if (l.status === "barred_by_law") continue; // a law's answer, not an office's gap
      expect(published.length, id).toBeGreaterThan(0);
      expect(
        published.every((c) => c.evidence[0]!.url.startsWith("https://")),
        id,
      ).toBe(true);
      expect(l.proposal?.author, id).toMatch(/not a (recommendation|finding)/);
      expect(officeFor(l, GAPS.offices)?.contacts.length, id).toBeGreaterThan(0);
    }
  });

  it("is written in German for the places that read German, the Swiss way", () => {
    for (const { topic: t, line: l } of gapsAt("LI", GAPS)) {
      for (const text of [t.label, t.question, l.summary, l.proposal!.collect]) {
        expect(text.de, t.key).toBeTruthy();
      }
    }
    expect(JSON.stringify(GAPS)).not.toContain("ß");
  });

  it("lays out the objections beside the purposes, and lists the companions a breakdown needs", () => {
    const t = GAPS.topics[0]!;
    expect(t.risks.length).toBeGreaterThan(0);
    expect(t.cautions.length).toBeGreaterThan(0);
    expect(t.companions.map((c) => c.en).join(" ")).toMatch(/Age and sex/);
  });

  it("gives an AI only what was read: it cannot answer with a figure no line holds", () => {
    const facts = buildGapsBrief(GAPS.topics[0]!, GAPS.coverage, (id) => gapPlaceName(id, "en"));
    expect(facts.map((f) => f.params.text).join("\n")).toContain("Denmark");
    const denmark = facts.find((f) => String(f.params.text).startsWith("Denmark"))!.id;
    expect(checkExplanation(`Denmark lists 80 countries of origin [${denmark}].`, facts).ok).toBe(
      false,
    );
    expect(checkExplanation(`Denmark lists 75 countries of origin [${denmark}].`, facts).ok).toBe(
      true,
    );
    expect(checkExplanation(`France is an enemy of statistics [${denmark}].`, facts).ok).toBe(
      false,
    );
  });
});

describe("a topic's address", () => {
  it("has no dot, so the English page is not mistaken for a file", () => {
    for (const t of GAPS.topics) {
      expect(topicHref(t.key)).not.toContain(".");
      expect(topicHref(t.key)).toMatch(/^\/statistics\/gaps\/[a-z0-9-]+$/);
    }
    expect(topicSlug("crime.by_background")).toBe("crime-by-background");
  });

  it("is one per topic", () => {
    const slugs = GAPS.topics.map((t) => topicSlug(t.key));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("finds the topic by its slug and by its key, as links already shared name it", () => {
    const [first] = GAPS.topics;
    expect(findTopic(GAPS.topics, topicSlug(first.key))).toBe(first);
    expect(findTopic(GAPS.topics, first.key)).toBe(first);
    expect(findTopic(GAPS.topics, first.key.replace(".", "%2E"))).toBe(first);
    expect(findTopic(GAPS.topics, "no-such-topic")).toBeUndefined();
    expect(findTopic(GAPS.topics, "%E0%A4%A")).toBeUndefined();
  });
});

describe("offices and proposals", () => {
  const office = (extra = {}) => ({
    key: "dk.stat",
    place: { scheme: "iso_3166_1", value: "DK" },
    name: "Stat",
    contacts: [
      { kind: "page", value: "https://example.org/contact" },
      { kind: "email", value: "info@example.org" },
    ],
    evidence: [{ ...ev, expect: ["info@example.org"] }],
    ...extra,
  });
  const proposal = { collect: { en: "Publish X." }, author: "Solon's configuration" };

  it("links a line to an office of its own place, and to a proposal that names one", () => {
    const g = defineGaps({
      topics: [{ ...topic, proposal }],
      offices: [office()],
      coverage: [
        line("DK", "a", "not_collected", {
          office: "dk.stat",
          proposal: { ...proposal, office: "dk.stat" },
        }),
      ],
    });
    expect(g.coverage[0]!.office).toBe("dk.stat");
    expect(g.topics[0]!.proposal?.collect.en).toBe("Publish X.");
  });

  it("refuses an office that is not in the registry, or belongs to another place", () => {
    expect(() =>
      defineGaps({
        topics: [topic],
        offices: [],
        coverage: [line("DK", "a", "published", { office: "gone" })],
      }),
    ).toThrow(/not in the registry/);
    expect(() =>
      defineGaps({
        topics: [topic],
        offices: [office()],
        coverage: [line("SE", "a", "published", { office: "dk.stat" })],
      }),
    ).toThrow(/belongs to DK, not SE/);
  });

  it("refuses an e-mail or telephone no cited page is expected to say", () => {
    expect(() =>
      defineGaps({
        topics: [topic],
        coverage: [],
        offices: [office({ evidence: [{ ...ev, expect: ["something else"] }] })],
      }),
    ).toThrow(/not among the words/);
  });

  it("refuses an office declared twice", () => {
    expect(() =>
      defineGaps({ topics: [topic], coverage: [], offices: [office(), office()] }),
    ).toThrow(/twice/);
  });

  it("holds Statistics Denmark as the first office, with its general channels", () => {
    const dk = GAPS.offices.find((o) => o.key === "dk.statistics-denmark");
    expect(dk?.contacts.map((c) => c.kind)).toEqual(["page", "email", "phone", "postal"]);
    expect(GAPS.coverage.find((c) => c.place.value === "DK")?.office).toBe("dk.statistics-denmark");
  });
});

describe("places a gap line can be about", () => {
  it("takes an ISO code or a Wikidata item, and refuses a value that does not fit its scheme", () => {
    const ok = (place: object) =>
      defineGaps({ topics: [topic], coverage: [{ ...line("DK", "a", "published"), place }] });
    expect(() => ok({ scheme: "wikidata", value: "Q23427" })).not.toThrow();
    expect(() => ok({ scheme: "wikidata", value: "DK" })).toThrow();
    expect(() => ok({ scheme: "iso_3166_1", value: "Q23427" })).toThrow();
    expect(() => ok({ scheme: "geonames", value: "1" })).toThrow();
  });

  it("names a place through the shared model: an ISO code by CLDR, a Wikidata item by its country pack", () => {
    expect(placeId({ scheme: "iso_3166_1", value: "DK" })).toBe("DK");
    expect(placeId({ scheme: "wikidata", value: "Q23427" })).toBe("wikidata:Q23427");
    expect(gapPlaceName("DK", "en")).toBe("Denmark");
    expect(gapPlaceName("wikidata:Q23427", "en")).toBe("South Ossetia");
    expect(gapPlaceName("wikidata:Q23427", "ru")).toBe("Южная Осетия");
    expect(gapPlaceName("wikidata:Q1", "en")).toBe("wikidata:Q1");
    expect(solonPlaceIds()).toContain("wikidata:Q23427");
    expect(solonPlaceIds()).toContain("LI");
  });

  it("lists South Ossetia as a gap against the places that publish, with its office and proposal", () => {
    const rows = gapsOf("crime.by_background", GAPS.coverage);
    const so = rows.find((r) => r.place === "wikidata:Q23427");
    expect(so?.variant).toBe("composite_background");
    expect(so?.publishedElsewhere).toContain("DK");
    const line = GAPS.coverage.find((c) => c.place.scheme === "wikidata")!;
    expect(line.office).toBe("so.state-statistics-office");
    expect(line.proposal?.office).toBe("so.state-statistics-office");
    expect(line.evidence.every((e) => e.unchecked || e.expect.length > 0)).toBe(true);
  });

  it("gives South Ossetia every line in Russian, from a page a program reads, beside a neighbour that publishes", () => {
    const lines = GAPS.coverage.filter((c) => c.place.value === "Q23427");
    expect(lines.length).toBeGreaterThanOrEqual(7);
    for (const l of lines) {
      const id = `${l.topic} ${l.variant}`;
      expect(l.summary.ru, id).toBeTruthy();
      expect(l.proposal?.collect.ru, id).toBeTruthy();
      expect(l.office, id).toBe("so.state-statistics-office");
      expect(
        l.evidence.every((e) => !e.unchecked && e.expect.length > 0),
        id,
      ).toBe(true);
      const elsewhere = gapsOf(l.topic, GAPS.coverage).find((r) => r.place === "wikidata:Q23427");
      expect(elsewhere?.publishedElsewhere.length, id).toBeGreaterThan(0);
    }
    const near = GAPS.coverage.filter(
      (c) => c.status === "published" && ["GE", "XK"].includes(c.place.value),
    );
    expect(new Set(near.map((c) => c.topic)).size).toBeGreaterThanOrEqual(6);
    expect(near.every((c) => c.summary.ru)).toBe(true);
  });
});
