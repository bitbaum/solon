/**
 * The contract for everything Places knows about the world's STRUCTURE — the
 * Zod schemas every module in this directory satisfies.
 *
 * Mechanism lives in src/lib/places and knows none of this by name. A new
 * country is a new pack plus its sources, metrics and schemes here, and an
 * importer; never an engine change. Design:
 * docs/design/2026-09-places-and-jurisdictions.md §3, §5.
 *
 * Labels live beside the thing they label, keyed by BCP 47 locale, rather than
 * in messages/*.json: a pack names its levels in the languages of its country
 * (Romansh included), which are not the site's locales, and contributing a
 * country must not mean editing five message files.
 */
import { z } from "zod";
import { componentRefs, modelProblems, type FactRef, type TaxModel } from "@/lib/tax-model";
import {
  FLOW_KINDS,
  LEVEL_COVERAGES,
  METRIC_UNITS,
  METRIC_VALUE_TYPES,
} from "@/lib/places/vocabulary";

/** A registry key: lower snake case. */
const registryKey = z.string().regex(/^[a-z][a-z0-9_]*$/, "lower snake case");
/** A metric key: dotted lower snake case, e.g. `tax.multiplier`. */
const metricKey = z
  .string()
  .regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/, "dotted lower snake case");
/** A source key: kebab case, the name of a dataset. */
const sourceKey = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab case");

/** Text in several languages, keyed by BCP 47 locale. At least one entry. */
export const localizedTextSchema = z
  .record(
    z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/, "a BCP 47 locale"),
    z.string().min(1),
  )
  .refine((text) => Object.keys(text).length > 0, "needs at least one locale");
export type LocalizedText = z.infer<typeof localizedTextSchema>;

export const levelSchema = z
  .object({
    key: registryKey,
    /** The level this one is `part_of`; null for the pack's root. */
    parent: registryKey.nullable(),
    /** A level beside the hierarchy, overlapping another (a school municipality). */
    overlaps: registryKey.optional(),
    /** `partial` when only some parents are divided into this level. */
    coverage: z.enum(LEVEL_COVERAGES).default("full"),
    /**
     * A level whose places refine an ancestor's figures: a fact held by one
     * of them stands for that ancestor level's, and wins over the ancestor's
     * own (a locality within a commune whose rate depends on the locality).
     */
    standsFor: registryKey.optional(),
    /**
     * A root that only groups the places under it and holds no law of its own
     * (the world, above its countries): /compare does not offer it as a level.
     */
    grouping: z.literal(true).optional(),
    names: localizedTextSchema,
  })
  .refine((level) => !(level.parent !== null && level.overlaps !== undefined), {
    message: "a level is either part of a parent or overlaps one, not both",
  });
export type Level = z.infer<typeof levelSchema>;

/**
 * What a reader sees of a tax model: its inputs, variants and components in
 * the country's words, and what the estimate leaves out. Required beside a
 * `taxModel`; every key the model names must be labelled.
 */
export const taxLabelsSchema = z.object({
  inputs: z.record(
    z.string(),
    z.object({ label: localizedTextSchema, hint: localizedTextSchema.optional() }),
  ),
  variants: z.record(z.string(), localizedTextSchema),
  components: z.record(z.string(), localizedTextSchema),
  /**
   * Yes-or-no inputs of which at most one is true, asked as one question:
   * which church, if any. `none` labels the answer that sets none of them.
   */
  choices: z
    .record(
      z.string(),
      z.object({
        label: localizedTextSchema,
        none: localizedTextSchema,
        options: z.array(z.string().min(1)).min(2),
      }),
    )
    .default({}),
  /** Said once beside every estimate. */
  excludes: localizedTextSchema,
  /**
   * The effective rate in the country's words, which say what the base is
   * ("of taxable income"): `yours` with `{rate}`, `example` with `{rate}` and
   * `{amount}`. Absent: the generic "of your income".
   */
  rate: z
    .object({
      yours: localizedTextSchema.refine(
        (text) => Object.values(text).every((t) => t.includes("{rate}")),
        "every locale names {rate}",
      ),
      example: localizedTextSchema.refine(
        (text) => Object.values(text).every((t) => t.includes("{rate}") && t.includes("{amount}")),
        "every locale names {rate} and {amount}",
      ),
    })
    .optional(),
  /** The base the map shows until the reader enters theirs: an example, and labelled as one. */
  exampleBase: z.number().positive().optional(),
});
export type TaxLabels = z.infer<typeof taxLabelsSchema>;

export const countryPackSchema = z.object({
  /** Also the file name under countries/. */
  key: registryKey,
  names: localizedTextSchema,
  /** ISO 4217. Checked against the runtime's CLDR data. */
  currency: z.string().regex(/^[A-Z]{3}$/),
  /**
   * ISO 3166-1 alpha-2, for the country's number formats: its amounts read as
   * its people write them (de-CH: CHF 13’050). Absent: the reader's locale alone.
   */
  region: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  /**
   * The country's own place id, for one with no ISO 3166-1 code (South Ossetia: its Wikidata item).
   * It is how a statement about the country (a statistics gap, a law) finds its pack; a pack with a
   * `region` is found by that.
   */
  nation: z.object({ scheme: registryKey, value: z.string().min(1) }).optional(),
  /**
   * It holds a place only until a pack of the place's own states it (the world pack, which holds
   * every country no other pack holds): the importer then moves the place to that pack, keeping its
   * id, its figures and its old path, which redirects. Its batches leave alone a place another
   * pack now holds, and the places under it.
   */
  yields: z.literal(true).optional(),
  fiscalYear: z.object({
    startMonthDay: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/, "MM-DD"),
  }),
  /** BCP 47 locales the country's own names are published in. */
  defaultLocales: z.array(z.string().min(2)).min(1),
  slug: z.object({
    strategy: z.enum(["official-name"]),
    transliterate: z.boolean(),
    /**
     * The language a path is read from when the place's own names are in a script paths are not
     * written in (Hebrew): its own name in that language, else the name used there. Left out,
     * the own name in the pack's default languages.
     */
    locale: z.string().min(2).optional(),
  }),
  levels: z.array(levelSchema).min(1),
  identifierSchemes: z.array(registryKey),
  /** The country's postcode format, a regular expression; absent when it has no postcodes. */
  postcodePattern: z.string().min(1).optional(),
  /**
   * A public address search the map's search box asks straight from the
   * reader's browser, so Solon never sees the address. `format` is the
   * service's API, which the browser code knows; `provider` is named beside
   * the search box.
   */
  addressSearch: z
    .object({
      format: z.enum(["geoadmin_search"]),
      url: z.url(),
      provider: z.string().min(1),
    })
    .optional(),
  /**
   * The sources that hold figures or places of this pack, computed from each source's `packs`
   * (definePlacesConfig): a source names its packs once, and the pack's list follows. A pack may
   * still write the list, but only as the sources themselves say it.
   */
  sources: z.array(sourceKey).default([]),
  instrumentKinds: z.array(registryKey).default([]),
  /** The country's income tax as data; validated against its levels and the metric catalog. */
  taxModel: z
    .custom<TaxModel>((value) => typeof value === "object" && value !== null, "a TaxModel")
    .optional(),
  taxLabels: taxLabelsSchema.optional(),
});
export type CountryPack = z.infer<typeof countryPackSchema>;

export const identifierSchemeSchema = z.object({
  key: registryKey,
  label: localizedTextSchema,
  /** A regular expression (source) every value must match in full. */
  pattern: z.string().min(1),
  /** Where a value is looked up, with `{value}` in place of the value. */
  urlTemplate: z.string().includes("{value}").optional(),
  /** Only a state authority may carry it: the anti-impersonation rule (§4.3). */
  reserved: z.boolean(),
  retired: z.literal(true).optional(),
  /**
   * The Wikidata property that holds the same code (ISO 3166-2 is P300), so a place carrying
   * it is found on Wikidata, and from there its photograph (`pnpm run places:photos`).
   */
  wikidataProperty: z
    .string()
    .regex(/^P[1-9][0-9]*$/)
    .optional(),
});
export type IdentifierScheme = z.infer<typeof identifierSchemeSchema>;

export const metricSchema = z.object({
  key: metricKey,
  label: localizedTextSchema,
  valueType: z.enum(METRIC_VALUE_TYPES),
  unit: z.enum(METRIC_UNITS),
  /** Values outside this band are quarantined and reported, not published (§8.3). */
  plausible: z.object({ min: z.number(), max: z.number() }).optional(),
  /**
   * A statistic a reader can chart (/statistics): what it measures in the
   * publisher's own terms, and the publisher's series it is read from, so
   * every chart can show the source series. Absent for figures that only
   * feed a calculation (a tariff, a multiplier).
   */
  statistic: z
    .object({
      definition: localizedTextSchema,
      series: z
        .object({
          publisher: z.string().min(1),
          /** The publisher's own code for the series. */
          code: z.string().min(1),
          /** The publisher's page for the series, for people. */
          url: z.url({ protocol: /^https$/ }),
          /** Within a dataset of several measures (an SDMX dataflow), the one read. */
          measure: z.string().min(1).optional(),
          /** The SDMX data key for one country, with `{iso3}` where its code goes. */
          key: z.string().min(1).optional(),
          /** Columns a row must carry to belong to this series, where a dataflow holds several under one measure. */
          match: z.record(z.string(), z.string()).optional(),
          /**
           * The adapter that reads this series for every country it covers. The World Bank's and
           * the OECD's sources are built from the metrics that name them (sources.ts), so a new
           * statistic there is its metric alone; Eurostat's are built from the budget taxonomies
           * and, for a place's population, area and output, from regional-metrics.ts.
           * A figure is credited to this series where this adapter read it, else to the source
           * that supplied it (a country's own statistics office). `national` names no adapter: no
           * one body reads it, so every figure is credited to its country's own office
           * (national-metrics.ts), and `url` is the definition the offices' series are held to.
           */
          read: z.enum(["worldbank_indicators", "oecd_sdmx", "eurostat_json", "national"]),
          /** The World Bank's database id for the series, when it is not the World Development Indicators (3: governance). */
          database: z.number().int().positive().optional(),
          /** What a published value is divided by to be stored: dollars kept in millions. */
          divideBy: z.number().positive().optional(),
        })
        .refine((s) => s.divideBy === undefined || s.read === "worldbank_indicators", {
          message: "only a World Bank series is divided",
        })
        .refine((s) => s.read !== "oecd_sdmx" || (s.measure !== undefined && s.key !== undefined), {
          message: "an OECD series names its measure and its data key",
        })
        .refine((s) => s.database === undefined || s.read === "worldbank_indicators", {
          message: "only a World Bank series names a database",
        }),
      /**
       * What the figures cover, in one sentence a reader sees beside every
       * chart: which levels of government, which part of the country. A number
       * without its scope invites the wrong comparison.
       */
      scope: localizedTextSchema.optional(),
      /**
       * The figure is set by law and changes only when the law does (a statutory
       * rate), so it can legitimately stay the same for years: the check for a
       * value carried forward (statistics/sanity.ts) does not apply to it.
       */
      fixedByLaw: z.literal(true).optional(),
    })
    .optional(),
  /**
   * Counted between two places (a `flows` row), not of one (a fact): which kind of
   * thing moves, so a page offers "people" whoever counted them. An amount of money
   * may be counted under a later period than the one it was earned in.
   */
  flow: z
    .object({
      counts: z.enum(FLOW_KINDS),
      /** Periods from the one an amount was earned in to the one it is counted under. */
      earnedBefore: z.number().int().min(0).optional(),
    })
    .optional(),
  retired: z.literal(true).optional(),
});
export type Metric = z.infer<typeof metricSchema>;

export const sourceSchema = z.object({
  key: sourceKey,
  /**
   * Keys this source was recorded under before (one source a country, folded into one for every
   * country): rows already held under them are still this source's. Read through `findSource`.
   */
  formerKeys: z.array(sourceKey).optional(),
  /**
   * Where it is fetched from: the box's hourly queue (`box`, the default), or a GitHub runner's
   * daily queue (`runner`) for a publisher that refuses the box's address (the World Bank answered
   * it HTTP 403, 2026-11-10). The run log is the same whichever side fetched.
   */
  fetchFrom: z.enum(["box", "runner"]).optional(),
  publisher: z.string().min(1),
  dataset: z.string().min(1),
  homepage: z.url(),
  /**
   * Where one dataset holds many series, each measure's own table: the publisher's code for it and
   * its page for people, so a figure opens its table and not the publisher's front page.
   */
  pages: z
    .record(
      metricKey,
      z.object({
        code: z.string().min(1),
        page: z.url({ protocol: /^https$/ }),
        /**
         * Where the publisher prints a figure in a document of its own (a yearly book, a part of a
         * year, which is a variant of the measure): the page for that year and variant, so a figure
         * opens the document it was read in.
         */
        readings: z
          .array(
            z.object({
              variant: z.string().min(1).optional(),
              year: z.number().int(),
              page: z.url({ protocol: /^https$/ }),
            }),
          )
          .optional(),
      }),
    )
    .optional(),
  /** SPDX identifier; must be on the licence policy or the importer does not run. */
  licence: z.string().min(1),
  attribution: localizedTextSchema.optional(),
  /** Cron expression the scheduler reads; no job has a hardcoded date. */
  cadence: z.string().regex(/^(\S+\s+){4}\S+$/, "a five-field cron expression"),
  /** Key of the adapter module in src/lib/places/adapters. */
  adapter: registryKey,
  /**
   * What the adapter needs to know about the world to map this source: which
   * levels and identifier schemes its rows become, which part of the source to
   * take. Validated by the adapter's own schema, so an adapter parses a format
   * and names no country.
   */
  options: z.record(z.string(), z.unknown()).default({}),
  packs: z.array(registryKey),
});
export type Source = z.infer<typeof sourceSchema>;

export const licenceSchema = z.object({
  /** SPDX identifier. */
  spdx: z.string().min(1),
  requiresAttribution: z.boolean(),
  /** Share-alike sources are excluded until a Register decision admits one (§13). */
  shareAlike: z.literal(false),
});
export type Licence = z.infer<typeof licenceSchema>;

export const instrumentKindSchema = z.object({
  key: registryKey,
  label: localizedTextSchema,
  retired: z.literal(true).optional(),
});
export type InstrumentKind = z.infer<typeof instrumentKindSchema>;

export const placesConfigSchema = z.object({
  packs: z.array(countryPackSchema),
  sources: z.array(sourceSchema),
  metrics: z.array(metricSchema),
  identifierSchemes: z.array(identifierSchemeSchema),
  instrumentKinds: z.array(instrumentKindSchema),
  licences: z.array(licenceSchema),
});
export type PlacesConfig = z.infer<typeof placesConfigSchema>;
/** What a config module declares, before defaults are filled in. */
export type PlacesConfigInput = z.input<typeof placesConfigSchema>;
export type CountryPackInput = z.input<typeof countryPackSchema>;
export type SourceInput = z.input<typeof sourceSchema>;
export type MetricInput = z.input<typeof metricSchema>;
export type IdentifierSchemeInput = z.input<typeof identifierSchemeSchema>;
export type InstrumentKindInput = z.input<typeof instrumentKindSchema>;

const duplicates = (keys: readonly string[]): string[] => [
  ...new Set(keys.filter((key, i) => keys.indexOf(key) !== i)),
];

function levelProblems(pack: CountryPack): string[] {
  const problems: string[] = [];
  const keys = pack.levels.map((level) => level.key);
  for (const key of duplicates(keys)) {
    problems.push(`pack "${pack.key}": level "${key}" is declared twice`);
  }
  const byKey = new Map(pack.levels.map((level) => [level.key, level]));
  const roots = pack.levels.filter(
    (level) => level.parent === null && level.overlaps === undefined,
  );
  if (roots.length !== 1) {
    problems.push(`pack "${pack.key}": needs exactly one root level, has ${roots.length}`);
  }
  for (const level of pack.levels) {
    for (const ref of [level.parent, level.overlaps]) {
      if (ref && !byKey.has(ref)) {
        problems.push(`pack "${pack.key}": level "${level.key}" refers to unknown level "${ref}"`);
      }
    }
    if (level.standsFor) {
      const ancestors: string[] = [];
      for (let up = byKey.get(level.parent ?? ""); up; up = byKey.get(up.parent ?? "")) {
        if (ancestors.includes(up.key)) {
          break;
        }
        ancestors.push(up.key);
      }
      if (!ancestors.includes(level.standsFor)) {
        problems.push(
          `pack "${pack.key}": level "${level.key}" stands for "${level.standsFor}", which is not above it`,
        );
      }
    }
    const seen = new Set<string>();
    let cursor: Level | undefined = level;
    while (cursor?.parent) {
      if (seen.has(cursor.key)) {
        problems.push(`pack "${pack.key}": level "${level.key}" is its own ancestor`);
        break;
      }
      seen.add(cursor.key);
      cursor = byKey.get(cursor.parent);
    }
  }
  return problems;
}

function taxModelProblems(pack: CountryPack, metrics: ReadonlyMap<string, Metric>): string[] {
  const model = pack.taxModel;
  if (!model) {
    return pack.taxLabels ? [`pack "${pack.key}": tax labels without a tax model`] : [];
  }
  const prefix = `pack "${pack.key}" tax model`;
  const problems = modelProblems(model).map((problem) => `${prefix}: ${problem}`);
  const labels = pack.taxLabels;
  if (!labels) {
    problems.push(`${prefix}: no taxLabels`);
  } else {
    const unlabelled = [
      ...model.inputs.filter((key) => !labels.inputs[key]).map((key) => `input "${key}"`),
      ...model.variants.filter((key) => !labels.variants[key]).map((key) => `variant "${key}"`),
      ...model.components
        .filter((c) => !labels.components[c.key])
        .map((c) => `component "${c.key}"`),
    ];
    problems.push(...unlabelled.map((what) => `${prefix}: ${what} has no label`));
    const amounts = new Set([model.base, ...model.components.flatMap((c) => c.base ?? [])]);
    const chosen = new Set<string>();
    for (const [key, choice] of Object.entries(labels.choices)) {
      for (const option of choice.options) {
        if (!model.inputs.includes(option) || amounts.has(option)) {
          problems.push(`${prefix}: choice "${key}" offers "${option}", not a yes-or-no input`);
        }
        if (chosen.has(option)) {
          problems.push(`${prefix}: "${option}" is offered by more than one choice`);
        }
        chosen.add(option);
      }
    }
  }
  const levels = new Set(pack.levels.map((level) => level.key));
  const refs: { reader: string; ref: FactRef; valueType: "tariff" | "number" }[] = [
    ...model.components.flatMap((component) =>
      componentRefs(component).map((ref) => ({
        reader: `"${component.key}"`,
        ref,
        valueType: ref === component.tariff ? ("tariff" as const) : ("number" as const),
      })),
    ),
    ...(model.limits ?? []).map((limit) => ({
      reader: "a limit",
      ref: limit.share,
      valueType: "number" as const,
    })),
  ];
  for (const { reader, ref, valueType } of refs) {
    if (!levels.has(ref.level)) {
      problems.push(`${prefix}: ${reader} reads unknown level "${ref.level}"`);
    }
    const metric = metrics.get(ref.metric);
    if (!metric) {
      problems.push(`${prefix}: ${reader} reads unknown metric "${ref.metric}"`);
    } else if (metric.valueType !== valueType) {
      problems.push(
        `${prefix}: ${reader} reads "${ref.metric}" as a ${valueType}, but it holds a ${metric.valueType}`,
      );
    }
  }
  return problems;
}

/**
 * Everything wrong across the registries, one sentence each; empty when the
 * config is sound. Zod checks each entry's shape; this checks what refers to
 * what.
 */
export function placesConfigProblems(config: PlacesConfig): string[] {
  const problems: string[] = [];
  const registries: [string, readonly string[]][] = [
    ["pack", config.packs.map((p) => p.key)],
    ["source", config.sources.map((s) => s.key)],
    ["metric", config.metrics.map((m) => m.key)],
    ["identifier scheme", config.identifierSchemes.map((s) => s.key)],
    ["instrument kind", config.instrumentKinds.map((k) => k.key)],
    ["licence", config.licences.map((l) => l.spdx)],
  ];
  for (const [name, keys] of registries) {
    for (const key of duplicates(keys)) {
      problems.push(`${name} "${key}" is declared twice`);
    }
  }

  // CLDR's full ISO 4217 list, test codes included; supportedValuesOf omits those.
  const currencyNames = new Intl.DisplayNames(["en"], { type: "currency", fallback: "none" });
  const regionNames = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  const packs = new Set(config.packs.map((p) => p.key));
  const sources = new Set(config.sources.map((s) => s.key));
  const schemes = new Set(config.identifierSchemes.map((s) => s.key));
  const kinds = new Set(config.instrumentKinds.map((k) => k.key));
  const licences = new Set(config.licences.map((l) => l.spdx));
  const metrics = new Map(config.metrics.map((m) => [m.key, m]));

  for (const pack of config.packs) {
    if (currencyNames.of(pack.currency) === undefined) {
      problems.push(`pack "${pack.key}": "${pack.currency}" is not an ISO 4217 currency`);
    }
    if (pack.region !== undefined && regionNames.of(pack.region) === undefined) {
      problems.push(`pack "${pack.key}": "${pack.region}" is not an ISO 3166-1 region`);
    }
    if (pack.nation && !pack.identifierSchemes.includes(pack.nation.scheme)) {
      problems.push(
        `pack "${pack.key}": its nation is identified by "${pack.nation.scheme}", which it does not list`,
      );
    }
    problems.push(...levelProblems(pack));
    for (const key of pack.identifierSchemes.filter((k) => !schemes.has(k))) {
      problems.push(`pack "${pack.key}": unknown identifier scheme "${key}"`);
    }
    for (const key of pack.sources.filter((k) => !sources.has(k))) {
      problems.push(`pack "${pack.key}": unknown source "${key}"`);
    }
    for (const key of pack.instrumentKinds.filter((k) => !kinds.has(k))) {
      problems.push(`pack "${pack.key}": unknown instrument kind "${key}"`);
    }
    problems.push(...taxModelProblems(pack, metrics));
  }
  const formerKeys = config.sources.flatMap((s) => s.formerKeys ?? []);
  for (const key of formerKeys) {
    if (sources.has(key)) problems.push(`former source key "${key}" is a current source's key`);
  }
  for (const key of new Set(formerKeys)) {
    if (formerKeys.indexOf(key) !== formerKeys.lastIndexOf(key))
      problems.push(`former source key "${key}" is claimed by two sources`);
  }
  for (const source of config.sources) {
    if (!licences.has(source.licence)) {
      problems.push(
        `source "${source.key}": licence "${source.licence}" is not on the licence policy`,
      );
    }
    for (const key of source.packs.filter((k) => !packs.has(k))) {
      problems.push(`source "${source.key}": unknown pack "${key}"`);
    }
  }
  for (const scheme of config.identifierSchemes) {
    try {
      new RegExp(`^(?:${scheme.pattern})$`);
    } catch {
      problems.push(`identifier scheme "${scheme.key}": pattern does not compile`);
    }
  }
  for (const metric of config.metrics) {
    if (metric.plausible && metric.plausible.min > metric.plausible.max) {
      problems.push(`metric "${metric.key}": plausible band is upside down`);
    }
  }
  return problems;
}

/** The source a stored row's key names: by its key, or by one it was recorded under before. */
export function findSource(config: PlacesConfig, key: string): Source | undefined {
  return config.sources.find((s) => s.key === key || s.formerKeys?.includes(key));
}

/** The sources that count what moves between places: those whose options name a flow metric. */
export function flowSources(config: Pick<PlacesConfig, "sources" | "metrics">): Source[] {
  const keys = config.metrics.filter((m) => m.flow).map((m) => JSON.stringify(m.key));
  return config.sources.filter((s) => {
    const options = JSON.stringify(s.options ?? {});
    return keys.some((key) => options.includes(key));
  });
}

/** Parse and cross-check a config, or throw naming every problem. */
export function definePlacesConfig(input: PlacesConfigInput): PlacesConfig {
  const parsed = placesConfigSchema.parse(input);
  // A pack's sources are the sources that name it, in registry order.
  const problems: string[] = [];
  const config: PlacesConfig = {
    ...parsed,
    packs: parsed.packs.map((pack) => {
      const sources = parsed.sources.filter((s) => s.packs.includes(pack.key)).map((s) => s.key);
      const written = [...pack.sources].sort();
      if (written.length > 0 && written.join() !== [...sources].sort().join()) {
        problems.push(
          `pack "${pack.key}": lists sources ${written.join(", ")} but the sources that name it are ${sources.join(", ") || "none"}; name the pack on the source instead`,
        );
      }
      return { ...pack, sources };
    }),
  };
  problems.push(...placesConfigProblems(config));
  if (problems.length > 0) {
    throw new Error(`Places config is invalid:\n- ${problems.join("\n- ")}`);
  }
  return config;
}
