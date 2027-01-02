/**
 * Contested places, compared question by question (design:
 * docs/design/2026-11-contested-law.md). The shape of the config and the
 * checks it must pass; the data is in `src/lib/config/places/contested.ts`.
 * No country is named here: a contest names its place and sides by the world
 * list's slugs and the law register's keys.
 */
import { z } from "zod";
import { localizedTextSchema } from "@/lib/config/places/schema";
import { actRefSchema, wordingSchema } from "@/lib/statistics/records";

/**
 * How a side stands to the place, in the order the page shows them: it governs it, it
 * administers it under an arrangement the quoted source names (a transitional
 * administration), or it regards it as part of its territory (`world.ts`, `claimedBy`).
 */
export const CONTEST_ROLES = ["governs", "administers", "claims"] as const;
export type ContestRole = (typeof CONTEST_ROLES)[number];

const keySchema = z.string().regex(/^[a-z][a-z0-9_]*$/, "lower snake case");

export const contestTopicSchema = z.object({
  key: keySchema,
  label: localizedTextSchema,
  /** The question asked of every side's text, the same for every place. */
  question: localizedTextSchema,
  /**
   * Asked only of a place where some side's text on it has been read. Left out, every place is
   * asked, and one with nothing read shows the question as open.
   */
  whereRead: z.boolean().default(false),
});
export type ContestTopic = z.infer<typeof contestTopicSchema>;

export const contestProvisionSchema = z.object({
  topic: keySchema,
  side: keySchema,
  /** How the text names the article: "Constitution, Art. 3". */
  label: z.string().min(1),
  /** The act in Solon's law register, when it holds it; null when Solon does not hold that side's law yet. */
  act: actRefSchema.nullable(),
  /** The publisher's anchor of the article in the held act (`art_3`). */
  provision: z.string().min(1).nullable(),
  /** The words, in the language they were read in, with a translation and the page. */
  quote: wordingSchema,
  /** Who translated the words quoted, when the quoted text is itself a translation of the law. */
  translator: z.string().min(1).optional(),
});
export type ContestProvision = z.infer<typeof contestProvisionSchema>;

/** Words a role, a zone or a description rests on: where they stand, the words, who translated them. */
export const contestQuoteSchema = z.object({
  /** Where the words stand: "Interim Agreement (1995), Art. XVII para. 2". */
  label: z.string().min(1),
  quote: wordingSchema,
  /** Who translated the words quoted, when the quoted text is itself a translation. */
  translator: z.string().min(1).optional(),
});
export type ContestQuote = z.infer<typeof contestQuoteSchema>;

/**
 * A part of the place that a source draws and that sides' roles are stated for (an area
 * class of an agreement): its name, and the words that define it, quoted with the page.
 */
export const contestZoneSchema = z.object({
  key: keySchema,
  name: localizedTextSchema,
  definition: contestQuoteSchema,
});
export type ContestZone = z.infer<typeof contestZoneSchema>;

export const contestSideSchema = z.object({
  key: keySchema,
  role: z.enum(CONTEST_ROLES),
  /** The law register's authority key, when Solon holds that side's law. */
  lawAuthority: z.string().min(1).nullable(),
  /**
   * The world list's slug of the side's own place. Left out, the side is what the world list
   * says: the place itself for the side that governs, the state that claims it otherwise.
   */
  place: z.string().min(1).optional(),
  /** The side's names, for a side the world list does not hold (a transitional administration). */
  names: localizedTextSchema.optional(),
  /**
   * The unit of the side's own hierarchy its places here sit in (a district of its statistics
   * office), so the page can open the list of them; left out where the side has no such unit.
   */
  lists: z.object({ scheme: keySchema, value: z.string().min(1) }).optional(),
  /** The zones the side's role is stated for; left out, the whole place. */
  zones: z.array(keySchema).default([]),
  /**
   * For land two packs each hold a unit for (an `area` contest): the side's own unit, by one of
   * its identifiers, and the country (ISO 3166-1) it is a unit of.
   */
  unit: z.object({ scheme: keySchema, value: z.string().min(1) }).optional(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  /**
   * The words the side's role rests on, quoted with the page: where a source says who
   * governs which part and over whom, or what a side regards as its territory. Required for
   * any side the world list does not state by itself.
   */
  basis: z.array(contestQuoteSchema).default([]),
});
export type ContestSide = z.infer<typeof contestSideSchema>;

/** How a body other than the sides describes the place, quoted and attributed (a UN resolution). */
export const contestDescriptionSchema = contestQuoteSchema;
export type ContestDescription = ContestQuote;

/**
 * A state of affairs no side claims in law, shown as a what-if and labelled one (a place as a
 * unit of another state): what the law that would then apply says on the same questions. It is
 * never a side: it has no column in the comparison, and its section says no law makes it so.
 */
export const contestScenarioSchema = z.object({
  key: keySchema,
  /** The scenario in Solon's words, the same for every reader: "A subject of the Russian Federation". */
  name: localizedTextSchema,
  /** Why it is a scenario and not a side: what the texts in force say, and what Solon has not read. */
  status: localizedTextSchema,
  /** The words that show no law makes it so today, and where the question comes from. */
  basis: z.array(contestQuoteSchema).min(1),
  /** What the law that would apply says on the questions every contest asks. */
  provisions: z
    .array(
      z.object({
        topic: keySchema,
        label: z.string().min(1),
        act: actRefSchema.nullable(),
        provision: z.string().min(1).nullable(),
        quote: wordingSchema,
        translator: z.string().min(1).optional(),
      }),
    )
    .min(1),
});
export type ContestScenario = z.infer<typeof contestScenarioSchema>;

export const contestSchema = z.object({
  /**
   * The page's slug: a place's slug in the world list (`src/lib/config/world.ts`), or, for an
   * `area`, the area's own.
   */
  place: z.string().min(1),
  /**
   * Land two packs each hold a unit for, and each side claims (design §4.1, shape B, §5.1): its
   * name in Solon's words, the same for every side. Absent for a place of the world list.
   */
  area: z.object({ names: localizedTextSchema }).optional(),
  /** The parts of the place that sides' roles are stated for, when a source draws any. */
  zones: z.array(contestZoneSchema).default([]),
  /** Who governs, administers and claims it; the order is the order on the page, by role. */
  sides: z.array(contestSideSchema).min(2),
  /** How others describe it (the label says who: "UN Security Council, resolution 497 (1981)"), each in its own words; Solon's copy never uses them. */
  described: z.array(contestDescriptionSchema).default([]),
  provisions: z.array(contestProvisionSchema).default([]),
  /** What-ifs no side claims in law, each labelled a scenario on the page. */
  scenarios: z.array(contestScenarioSchema).default([]),
  /** What the comparison leaves open, and what would fill it. */
  open: localizedTextSchema.optional(),
});
export type Contest = z.infer<typeof contestSchema>;
export type ContestInput = z.input<typeof contestSchema>;

export function defineContestTopics(input: readonly z.input<typeof contestTopicSchema>[]) {
  const topics = input.map((t) => contestTopicSchema.parse(t));
  const seen = new Set<string>();
  for (const t of topics) {
    if (seen.has(t.key)) throw new Error(`contest topic "${t.key}" is declared twice`);
    seen.add(t.key);
  }
  return topics;
}

/** Problems with the contests against the topics; empty when they are sound. */
export function contestProblems(
  topics: readonly ContestTopic[],
  contests: readonly Contest[],
): string[] {
  const problems: string[] = [];
  const topicKeys = new Set(topics.map((t) => t.key));
  const places = new Set<string>();
  for (const c of contests) {
    if (places.has(c.place)) problems.push(`contest "${c.place}" is declared twice`);
    places.add(c.place);
    const sideKeys = c.sides.map((s) => s.key);
    if (new Set(sideKeys).size !== sideKeys.length) {
      problems.push(`contest "${c.place}": a side is declared twice`);
    }
    const ruling = c.sides.filter((s) => s.role !== "claims");
    if (c.area) {
      // Every side claims the land in a text of its own; who administers which part is a row
      // from a source that reports it, not a role.
      if (ruling.length > 0) {
        problems.push(`contest "${c.place}": an area's sides claim it; none is said to govern`);
      }
      for (const side of c.sides) {
        if (!side.unit || !side.country) {
          problems.push(`contest "${c.place}": side "${side.key}" names no unit or country`);
        }
        if (!c.provisions.some((p) => p.side === side.key && p.topic === "territory")) {
          problems.push(`contest "${c.place}": side "${side.key}" states no claim in its own text`);
        }
      }
    } else if (ruling.length === 0) {
      problems.push(`contest "${c.place}": a side governs or administers the place`);
    }
    // Where more than one side governs, each says where or over whom, in a source's words.
    if (ruling.length > 1) {
      for (const s of ruling) {
        if (s.zones.length === 0 && s.basis.length === 0) {
          problems.push(
            `contest "${c.place}": side "${s.key}" shares the place and says neither where nor on what basis`,
          );
        }
      }
    }
    // Fixed order by role, never by preference: who governs, who administers, then each claimant.
    const ranks = c.sides.map((s) => CONTEST_ROLES.indexOf(s.role));
    if (ranks.some((r, i) => i > 0 && r < ranks[i - 1]!)) {
      problems.push(
        `contest "${c.place}": the sides are in the order governs, administers, claims`,
      );
    }
    const zoneKeys = new Set(c.zones.map((z) => z.key));
    if (zoneKeys.size !== c.zones.length)
      problems.push(`contest "${c.place}": a zone is declared twice`);
    for (const s of c.sides) {
      if (s.place && s.names) {
        problems.push(`contest "${c.place}": side "${s.key}" names a place and names of its own`);
      }
      if ((s.place || s.names) && s.basis.length === 0) {
        problems.push(
          `contest "${c.place}": side "${s.key}" is not stated by the world list and quotes no basis`,
        );
      }
      for (const z of s.zones) {
        if (!zoneKeys.has(z)) problems.push(`contest "${c.place}": zone "${z}" does not exist`);
      }
    }
    const untranslated = [
      ...c.zones.map((z) => z.definition),
      ...c.sides.flatMap((s) => s.basis),
      ...c.described,
    ].filter(({ quote }) => quote.lang !== "en" && !quote.translation?.en);
    for (const u of untranslated) {
      problems.push(`contest "${c.place}": ${u.label} is quoted without an English translation`);
    }
    const scenarioKeys = c.scenarios.map((x) => x.key);
    if (new Set(scenarioKeys).size !== scenarioKeys.length) {
      problems.push(`contest "${c.place}": a scenario is declared twice`);
    }
    for (const x of c.scenarios) {
      const at = `contest "${c.place}", scenario "${x.key}"`;
      // A scenario is never a side: it may not take a side's key, nor be told apart only by it.
      if (sideKeys.includes(x.key)) problems.push(`${at}: a scenario is not a side`);
      for (const b of x.basis) {
        if (b.quote.lang !== "en" && !b.quote.translation?.en) {
          problems.push(`${at}: ${b.label} is quoted without an English translation`);
        }
      }
      for (const p of x.provisions) {
        if (!topicKeys.has(p.topic)) problems.push(`${at}: topic "${p.topic}" does not exist`);
        if (p.provision && !p.act) problems.push(`${at}: "${p.label}" names an article but no act`);
        if (p.quote.lang !== "en" && !p.quote.translation?.en) {
          problems.push(`${at}: "${p.label}" is quoted without an English translation`);
        }
      }
    }
    for (const p of c.provisions) {
      if (!topicKeys.has(p.topic)) {
        problems.push(`contest "${c.place}": topic "${p.topic}" does not exist`);
      }
      const side = c.sides.find((s) => s.key === p.side);
      if (!side) {
        problems.push(`contest "${c.place}": side "${p.side}" does not exist`);
        continue;
      }
      if (p.act && p.act.authority !== side.lawAuthority) {
        problems.push(
          `contest "${c.place}": "${p.label}" cites an act of "${p.act.authority}", not of its side's authority`,
        );
      }
      if (p.provision && !p.act) {
        problems.push(`contest "${c.place}": "${p.label}" names an article but no act`);
      }
      if (p.quote.lang !== "en" && !p.quote.translation?.en) {
        problems.push(
          `contest "${c.place}": "${p.label}" is quoted without an English translation`,
        );
      }
    }
  }
  return problems;
}

export function defineContests(
  topics: readonly ContestTopic[],
  input: readonly ContestInput[],
): Contest[] {
  const contests = input.map((c) => contestSchema.parse(c));
  const problems = contestProblems(topics, contests);
  if (problems.length > 0) throw new Error(`contested places:\n- ${problems.join("\n- ")}`);
  return contests;
}
