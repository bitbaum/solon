/**
 * Places — every jurisdiction, official and founded (design:
 * docs/design/2026-09-places-and-jurisdictions.md §4).
 *
 * Kept apart from schema.ts, which mirrors the Prisma-era tables byte for byte;
 * this module only adds. drizzle.config.ts lists both files.
 *
 * Rules every table here follows:
 * - Ids are minted in the app, as in schema.ts.
 * - Nothing is deleted. Valid time (`valid_from`/`valid_to`, dates: the period
 *   a row describes, null = unknown start / still current) is separate from
 *   record time (`recorded_at`; `superseded_at` when a correction replaced the
 *   row). "What did Solon say on 1 March?" always has an answer.
 * - Every row that reports the world cites a `sources` row.
 * - No country, level, metric or currency appears in this file. The registry
 *   tables (`place_*`) are projections of src/lib/config/places, written only
 *   by places:sync-config (src/lib/places/sync-config.ts); facts FK into them.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgMaterializedView,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
  type AnyPgColumn,
  customType,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import {
  AREA_ASSERTIONS,
  FACT_METHODS,
  FLOW_METHODS,
  IMPORT_RUN_STATUSES,
  JURISDICTION_ORIGINS,
  JURISDICTION_RELATIONS,
  METRIC_VALUE_TYPES,
  NAME_TYPES,
  SELF_STATED_RELATIONS,
  sqlList,
  type AreaAssertion,
  type FactMethod,
  type FactQuality,
  type FlowMethod,
  FACT_QUALITIES,
  type ImportRunStatus,
  type JurisdictionOrigin,
  type JurisdictionRelation,
  type MetricValueType,
  type NameType,
} from "@/lib/places/vocabulary";
import { organizations, proposals } from "./schema";

const uuid = () => randomUUID();
const recordedAt = () =>
  timestamp("recorded_at", { precision: 3, mode: "date" }).notNull().defaultNow();
const supersededAt = () => timestamp("superseded_at", { precision: 3, mode: "date" });
const retiredAt = () => timestamp("retired_at", { precision: 3, mode: "date" });
const validFrom = () => date("valid_from");
const validTo = () => date("valid_to");
const validPeriod = (name: string, from: AnyPgColumn, to: AnyPgColumn) =>
  check(name, sql`${to} IS NULL OR ${from} IS NULL OR ${to} > ${from}`);

// ---------------------------------------------------------------------------
// Registries — projections of config, written only by places:sync-config.
// ---------------------------------------------------------------------------

export const placeCountryPacks = pgTable("place_country_packs", {
  key: text("key").primaryKey(),
  retiredAt: retiredAt(),
});

export const placeLevels = pgTable(
  "place_levels",
  {
    packKey: text("pack_key").notNull(),
    key: text("key").notNull(),
    parentKey: text("parent_key"),
    retiredAt: retiredAt(),
  },
  (t) => [
    primaryKey({ name: "place_levels_pkey", columns: [t.packKey, t.key] }),
    foreignKey({
      columns: [t.packKey],
      foreignColumns: [placeCountryPacks.key],
      name: "place_levels_pack_key_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const placeMetrics = pgTable(
  "place_metrics",
  {
    key: text("key").primaryKey(),
    valueType: text("value_type").$type<MetricValueType>().notNull(),
    retiredAt: retiredAt(),
  },
  (t) => [
    check(
      "place_metrics_value_type_check",
      sql`${t.valueType} IN (${sql.raw(sqlList(METRIC_VALUE_TYPES))})`,
    ),
  ],
);

export const placeIdentifierSchemes = pgTable("place_identifier_schemes", {
  key: text("key").primaryKey(),
  /** Only a state authority may carry it — enforced by a trigger on identifiers. */
  reserved: boolean("reserved").notNull(),
  retiredAt: retiredAt(),
});

export const placeInstrumentKinds = pgTable("place_instrument_kinds", {
  key: text("key").primaryKey(),
  retiredAt: retiredAt(),
});

/** One row per sync that changed something: which config, from which commit. */
export const placeConfigSyncs = pgTable("place_config_syncs", {
  id: text("id").primaryKey().$defaultFn(uuid),
  /** sha256 of the canonical JSON of the projected registries. */
  configSha256: text("config_sha256").notNull(),
  gitSha: text("git_sha"),
  /** What changed: inserted, updated and retired keys per registry. */
  changes: jsonb("changes").notNull(),
  syncedAt: timestamp("synced_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Where every fact comes from.
// ---------------------------------------------------------------------------

/** One row per retrieval; the raw bytes are kept under their hash (§4.6). */
export const sources = pgTable(
  "sources",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    /** Key in the source registry (config/places/sources.ts). */
    sourceKey: text("source_key").notNull(),
    retrievedAt: timestamp("retrieved_at", { precision: 3, mode: "date" }).notNull(),
    url: text("url"),
    contentSha256: varchar("content_sha256", { length: 64 }).notNull(),
    /** Where the snapshot's bytes are stored, relative to the snapshot store. */
    snapshotKey: text("snapshot_key").notNull(),
    importerVersion: text("importer_version").notNull(),
    licenceSpdx: text("licence_spdx").notNull(),
  },
  (t) => [
    index("sources_source_key_retrieved_at_idx").on(t.sourceKey, t.retrievedAt),
    check("sources_content_sha256_check", sql`${t.contentSha256} ~ '^[0-9a-f]{64}$'`),
  ],
);

/** One row per import run, dry or real — what it saw, did and refused. */
export const placeImportRuns = pgTable(
  "place_import_runs",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    sourceKey: text("source_key").notNull(),
    sourceId: text("source_id"),
    status: text("status").$type<ImportRunStatus>().notNull(),
    /** Counts per change kind, quarantined values, and the error when it failed. */
    report: jsonb("report").notNull(),
    startedAt: timestamp("started_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { precision: 3, mode: "date" }),
  },
  (t) => [
    check(
      "place_import_runs_status_check",
      sql`${t.status} IN (${sql.raw(sqlList(IMPORT_RUN_STATUSES))})`,
    ),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "place_import_runs_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    // The queue reads each source's latest runs, and the hourly call the runs that failed lately:
    // without these, both scan a log that only grows (it refuses deletes).
    index("place_import_runs_source_key_started_at_idx").on(t.sourceKey, t.startedAt.desc()),
    index("place_import_runs_status_finished_at_idx").on(t.status, t.finishedAt),
  ],
);

// ---------------------------------------------------------------------------
// Authorities and what is said about them.
// ---------------------------------------------------------------------------

export const jurisdictions = pgTable(
  "jurisdictions",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    origin: text("origin").$type<JurisdictionOrigin>().notNull(),
    /** Which pack describes it; null for founded rows and uncovered states. */
    countryPack: text("country_pack"),
    levelKey: text("level_key"),
    /** Required for founded and proposed rows, forbidden for state rows. */
    organizationId: text("organization_id"),
    /** State rows: the readable path built by the pack's slug rules. */
    slugPath: text("slug_path"),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
  },
  (t) => [
    uniqueIndex("jurisdictions_organization_id_key").on(t.organizationId),
    uniqueIndex("jurisdictions_slug_path_key").on(t.slugPath),
    check(
      "jurisdictions_origin_check",
      sql`${t.origin} IN (${sql.raw(sqlList(JURISDICTION_ORIGINS))})`,
    ),
    check(
      "jurisdictions_origin_shape",
      sql`(${t.origin} = 'state' AND ${t.organizationId} IS NULL AND ${t.slugPath} IS NOT NULL)
        OR (${t.origin} IN ('founded', 'proposed') AND ${t.organizationId} IS NOT NULL
            AND ${t.levelKey} IS NULL AND ${t.countryPack} IS NULL AND ${t.slugPath} IS NULL)`,
    ),
    // The composite FK below is skipped when either column is null, so a level
    // without its pack would escape it. This closes that door.
    check(
      "jurisdictions_level_needs_pack",
      sql`${t.levelKey} IS NULL OR ${t.countryPack} IS NOT NULL`,
    ),
    validPeriod("jurisdictions_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.countryPack],
      foreignColumns: [placeCountryPacks.key],
      name: "jurisdictions_country_pack_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.countryPack, t.levelKey],
      foreignColumns: [placeLevels.packKey, placeLevels.key],
      name: "jurisdictions_level_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.organizationId],
      foreignColumns: [organizations.id],
      name: "jurisdictions_organization_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const jurisdictionNames = pgTable(
  "jurisdiction_names",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    jurisdictionId: text("jurisdiction_id").notNull(),
    /** BCP 47. */
    locale: text("locale").notNull(),
    /** ISO 15924, when the source says. */
    script: varchar("script", { length: 4 }),
    name: text("name").notNull(),
    nameType: text("name_type").$type<NameType>().notNull(),
    /** Which authority uses this name, when it is not the place's own. */
    usedById: text("used_by_id"),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    index("jurisdiction_names_jurisdiction_id_idx").on(t.jurisdictionId),
    check(
      "jurisdiction_names_name_type_check",
      sql`${t.nameType} IN (${sql.raw(sqlList(NAME_TYPES))})`,
    ),
    check(
      "jurisdiction_names_script_check",
      sql`${t.script} IS NULL OR ${t.script} ~ '^[A-Z][a-z]{3}$'`,
    ),
    validPeriod("jurisdiction_names_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "jurisdiction_names_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.usedById],
      foreignColumns: [jurisdictions.id],
      name: "jurisdiction_names_used_by_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "jurisdiction_names_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const jurisdictionIdentifiers = pgTable(
  "jurisdiction_identifiers",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    jurisdictionId: text("jurisdiction_id").notNull(),
    scheme: text("scheme").notNull(),
    value: text("value").notNull(),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    // One holder per code per start date, among rows not superseded. The
    // coalesce makes "unknown start" one value rather than many NULLs.
    uniqueIndex("jurisdiction_identifiers_scheme_value_valid_from_key")
      .on(t.scheme, t.value, sql`coalesce(${t.validFrom}, '-infinity'::date)`)
      .where(sql`${t.supersededAt} IS NULL`),
    index("jurisdiction_identifiers_jurisdiction_id_idx").on(t.jurisdictionId),
    validPeriod("jurisdiction_identifiers_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "jurisdiction_identifiers_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.scheme],
      foreignColumns: [placeIdentifierSchemes.key],
      name: "jurisdiction_identifiers_scheme_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "jurisdiction_identifiers_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/** A piece of land, as a geometry dataset draws it. The database holds no geometry (§4.4). */
export const areas = pgTable(
  "areas",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    /** A feature in a versioned geometry asset. */
    geometryRef: text("geometry_ref").notNull(),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    validPeriod("areas_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "areas_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const areaAssertions = pgTable(
  "area_assertions",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    jurisdictionId: text("jurisdiction_id").notNull(),
    areaId: text("area_id").notNull(),
    assertion: text("assertion").$type<AreaAssertion>().notNull(),
    /** Whose view the row reports, when a source reports a position. */
    assertedById: text("asserted_by_id"),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    index("area_assertions_area_id_idx").on(t.areaId),
    index("area_assertions_jurisdiction_id_idx").on(t.jurisdictionId),
    check(
      "area_assertions_assertion_check",
      sql`${t.assertion} IN (${sql.raw(sqlList(AREA_ASSERTIONS))})`,
    ),
    validPeriod("area_assertions_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "area_assertions_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.areaId],
      foreignColumns: [areas.id],
      name: "area_assertions_area_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.assertedById],
      foreignColumns: [jurisdictions.id],
      name: "area_assertions_asserted_by_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "area_assertions_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const jurisdictionRelations = pgTable(
  "jurisdiction_relations",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    fromId: text("from_id").notNull(),
    toId: text("to_id").notNull(),
    relation: text("relation").$type<JurisdictionRelation>().notNull(),
    /** Required, except for what a founded place states about itself. */
    sourceId: text("source_id"),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    // Exactly one current parent per child, within each authority's own
    // hierarchy — which holds even under dispute (§4.5).
    uniqueIndex("jurisdiction_relations_one_current_parent")
      .on(t.fromId)
      .where(sql`${t.relation} = 'part_of' AND ${t.validTo} IS NULL AND ${t.supersededAt} IS NULL`),
    index("jurisdiction_relations_from_id_relation_idx").on(t.fromId, t.relation),
    index("jurisdiction_relations_to_id_relation_idx").on(t.toId, t.relation),
    check(
      "jurisdiction_relations_relation_check",
      sql`${t.relation} IN (${sql.raw(sqlList(JURISDICTION_RELATIONS))})`,
    ),
    check("jurisdiction_relations_not_self", sql`${t.fromId} <> ${t.toId}`),
    check(
      "jurisdiction_relations_sourced",
      sql`${t.sourceId} IS NOT NULL OR ${t.relation} IN (${sql.raw(sqlList(SELF_STATED_RELATIONS))})`,
    ),
    validPeriod("jurisdiction_relations_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.fromId],
      foreignColumns: [jurisdictions.id],
      name: "jurisdiction_relations_from_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.toId],
      foreignColumns: [jurisdictions.id],
      name: "jurisdiction_relations_to_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "jurisdiction_relations_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * Every path a place's page has ever had (design:
 * docs/design/2026-11-place-navigation.md, "URLs"). One canonical path per
 * target; the others answer with a redirect to it. A path points at a
 * jurisdiction or at an area, never both, and being the primary key it is
 * unique across the two. Never deleted; only `canonical` may change.
 */
export const placePaths = pgTable(
  "place_paths",
  {
    path: text("path").primaryKey(),
    jurisdictionId: text("jurisdiction_id"),
    areaId: text("area_id"),
    canonical: boolean("canonical").notNull(),
    recordedAt: recordedAt(),
  },
  (t) => [
    uniqueIndex("place_paths_one_canonical_jurisdiction")
      .on(t.jurisdictionId)
      .where(sql`${t.canonical} AND ${t.jurisdictionId} IS NOT NULL`),
    uniqueIndex("place_paths_one_canonical_area")
      .on(t.areaId)
      .where(sql`${t.canonical} AND ${t.areaId} IS NOT NULL`),
    index("place_paths_jurisdiction_id_idx").on(t.jurisdictionId),
    index("place_paths_area_id_idx").on(t.areaId),
    check("place_paths_one_target", sql`(${t.jurisdictionId} IS NULL) <> (${t.areaId} IS NULL)`),
    check("place_paths_shape", sql`${t.path} ~ '^[^/]+(/[^/]+)*$'`),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "place_paths_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.areaId],
      foreignColumns: [areas.id],
      name: "place_paths_area_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * A measured value of a place for a period: a tax multiplier, a tariff, a
 * population. Bitemporal: the current view takes, per key, the row whose
 * `superseded_at` is null. A correction supersedes; it never overwrites.
 */
export const facts = pgTable(
  "facts",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    jurisdictionId: text("jurisdiction_id").notNull(),
    metricKey: text("metric_key").notNull(),
    /** Which variant of the metric (a tariff for married people); null when it has none. */
    variant: text("variant"),
    validFrom: date("valid_from").notNull(),
    validTo: validTo(),
    valueNumeric: numeric("value_numeric"),
    valueJson: jsonb("value_json"),
    unit: text("unit"),
    /** ISO 4217, per fact. No currency is assumed anywhere. */
    currency: varchar("currency", { length: 3 }),
    sourceId: text("source_id").notNull(),
    method: text("method").$type<FactMethod>().notNull(),
    /** What the publisher says about the figure's reliability; `normal` when it says nothing. */
    quality: text("quality").$type<FactQuality>().notNull().default("normal"),
    /** The publisher's own code for it (an SDMX OBS_STATUS such as `P`), when it gives one. */
    publisherFlag: text("publisher_flag"),
    /** For `corrected` facts: the decision that made the correction. */
    correctedByProposalId: text("corrected_by_proposal_id"),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    index("facts_jurisdiction_id_metric_key_valid_from_idx").on(
      t.jurisdictionId,
      t.metricKey,
      t.validFrom,
    ),
    // A statistic across every place (the statistics pages, a rank among countries): the current
    // figures of one metric, without reading every place's other series.
    index("facts_metric_current_idx")
      .on(t.metricKey, t.jurisdictionId, t.validFrom.desc())
      .where(sql`${t.supersededAt} IS NULL AND ${t.variant} IS NULL`),
    // One current row per fact key, so "the current value" is never a choice.
    uniqueIndex("facts_one_current_per_key")
      .on(t.jurisdictionId, t.metricKey, sql`coalesce(${t.variant}, '')`, t.validFrom)
      .where(sql`${t.supersededAt} IS NULL`),
    check("facts_method_check", sql`${t.method} IN (${sql.raw(sqlList(FACT_METHODS))})`),
    check("facts_quality_check", sql`${t.quality} IN (${sql.raw(sqlList(FACT_QUALITIES))})`),
    check("facts_one_value", sql`(${t.valueNumeric} IS NULL) <> (${t.valueJson} IS NULL)`),
    check("facts_currency_check", sql`${t.currency} IS NULL OR ${t.currency} ~ '^[A-Z]{3}$'`),
    check(
      "facts_correction_names_its_decision",
      sql`(${t.method} = 'corrected') = (${t.correctedByProposalId} IS NOT NULL)`,
    ),
    validPeriod("facts_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "facts_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.metricKey],
      foreignColumns: [placeMetrics.key],
      name: "facts_metric_key_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "facts_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.correctedByProposalId],
      foreignColumns: [proposals.id],
      name: "facts_corrected_by_proposal_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * A fact's sibling: so much of something (people, households, their income)
 * from one place to another in a period, as one source counted it. The metric
 * says what is counted and by whom, so two publishers counting differently
 * never share a key. Bitemporal as facts are: one current row per pair, metric
 * and period; a changed count supersedes and never overwrites.
 *
 * Two indexes, both over current rows only, are the two reads that matter: a
 * place's departures over time (the unique key, led by `from`) and its
 * arrivals over time (led by the metric, then `to`, so the metrics in use are
 * also read from it without scanning the table). Scale and row size:
 * docs/design/2026-12-moves.md.
 */
export const flows = pgTable(
  "flows",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    fromJurisdictionId: text("from_jurisdiction_id").notNull(),
    toJurisdictionId: text("to_jurisdiction_id").notNull(),
    metricKey: text("metric_key").notNull(),
    validFrom: date("valid_from").notNull(),
    validTo: validTo(),
    valueNumeric: numeric("value_numeric").notNull(),
    unit: text("unit"),
    /** ISO 4217, per flow. No currency is assumed anywhere. */
    currency: varchar("currency", { length: 3 }),
    sourceId: text("source_id").notNull(),
    method: text("method").$type<FlowMethod>().notNull(),
    quality: text("quality").$type<FactQuality>().notNull().default("normal"),
    publisherFlag: text("publisher_flag"),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    uniqueIndex("flows_one_current_per_key")
      .on(t.fromJurisdictionId, t.metricKey, t.validFrom, t.toJurisdictionId)
      .where(sql`${t.supersededAt} IS NULL`),
    index("flows_arrivals_idx")
      .on(t.metricKey, t.toJurisdictionId, t.validFrom)
      .where(sql`${t.supersededAt} IS NULL`),
    check("flows_between_two_places", sql`${t.fromJurisdictionId} <> ${t.toJurisdictionId}`),
    check("flows_method_check", sql`${t.method} IN (${sql.raw(sqlList(FLOW_METHODS))})`),
    check("flows_quality_check", sql`${t.quality} IN (${sql.raw(sqlList(FACT_QUALITIES))})`),
    check("flows_currency_check", sql`${t.currency} IS NULL OR ${t.currency} ~ '^[A-Z]{3}$'`),
    validPeriod("flows_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.fromJurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "flows_from_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.toJurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "flows_to_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.metricKey],
      foreignColumns: [placeMetrics.key],
      name: "flows_metric_key_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "flows_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * Where every state place sits: itself (depth 0) and each place it is part of
 * today, with how many steps up. A materialized view over the current `part_of`
 * relations (migration 0025), rebuilt by the importer at the end of every
 * applied run; it is read, never written, so the rule that Places rows are
 * never deleted holds. `existing()`: drizzle-kit does not manage it.
 */
export const placeAncestors = pgMaterializedView("place_ancestors", {
  placeId: text("place_id").notNull(),
  ancestorId: text("ancestor_id").notNull(),
  depth: integer("depth").notNull(),
}).existing();

/**
 * A postcode locality and a place it lies in (§8.2). One postcode may span
 * several places, so a lookup can return several rows; `share` is the part of
 * the locality's addresses inside this place, as the source states it (null
 * when it states none). Written only by importers, per source, like relations.
 */
export const placePostcodes = pgTable(
  "place_postcodes",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    packKey: text("pack_key").notNull(),
    postcode: text("postcode").notNull(),
    /** The locality's name as the postcode directory writes it. */
    locality: text("locality").notNull(),
    jurisdictionId: text("jurisdiction_id").notNull(),
    share: numeric("share"),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    uniqueIndex("place_postcodes_one_current_per_key")
      .on(
        t.packKey,
        t.postcode,
        t.locality,
        t.jurisdictionId,
        sql`coalesce(${t.validFrom}, '-infinity'::date)`,
      )
      .where(sql`${t.supersededAt} IS NULL`),
    index("place_postcodes_pack_key_postcode_idx").on(t.packKey, t.postcode),
    index("place_postcodes_jurisdiction_id_idx").on(t.jurisdictionId),
    check(
      "place_postcodes_share_range",
      sql`${t.share} IS NULL OR (${t.share} > 0 AND ${t.share} <= 1)`,
    ),
    validPeriod("place_postcodes_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.packKey],
      foreignColumns: [placeCountryPacks.key],
      name: "place_postcodes_pack_key_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "place_postcodes_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "place_postcodes_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/** A way to take part in a state place; founded places derive theirs from their charter (§4.7). */
export const instruments = pgTable(
  "instruments",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    jurisdictionId: text("jurisdiction_id").notNull(),
    kind: text("kind").notNull(),
    /** Shape given by the instrument kind's schema in config. */
    eligibility: jsonb("eligibility").notNull(),
    requirements: jsonb("requirements").notNull(),
    howKey: text("how_key"),
    officialUrl: text("official_url"),
    sourceId: text("source_id").notNull(),
    validFrom: validFrom(),
    validTo: validTo(),
    recordedAt: recordedAt(),
    supersededAt: supersededAt(),
  },
  (t) => [
    index("instruments_jurisdiction_id_idx").on(t.jurisdictionId),
    validPeriod("instruments_valid_period", t.validFrom, t.validTo),
    foreignKey({
      columns: [t.jurisdictionId],
      foreignColumns: [jurisdictions.id],
      name: "instruments_jurisdiction_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.kind],
      foreignColumns: [placeInstrumentKinds.key],
      name: "instruments_kind_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.sourceId],
      foreignColumns: [sources.id],
      name: "instruments_source_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export type Jurisdiction = typeof jurisdictions.$inferSelect;
export type JurisdictionName = typeof jurisdictionNames.$inferSelect;
export type JurisdictionIdentifier = typeof jurisdictionIdentifiers.$inferSelect;
export type JurisdictionRelationRow = typeof jurisdictionRelations.$inferSelect;
export type Fact = typeof facts.$inferSelect;
export type FlowRow = typeof flows.$inferSelect;
export type Source = typeof sources.$inferSelect;
export type PlaceImportRun = typeof placeImportRuns.$inferSelect;

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/**
 * A place's photograph as Solon serves it: the bytes of one Wikimedia Commons
 * thumbnail, read once (src/lib/places/photo-store.ts) and kept, so a page
 * never waits on Wikimedia and a deploy never empties the store. Keyed by the
 * Commons file and the width; a file is never rewritten, so a row is never
 * updated.
 *
 * Retired: photographs live in the R2 bucket. With one configured this table
 * is only read, and src/lib/places/photo-drain.ts empties it; dropping it is
 * the one manual step left (AGENTS.md, "Photos").
 */
export const placePhotoBytes = pgTable("place_photo_bytes", {
  /** `<Commons file name>@<width>`. */
  key: text("key").primaryKey(),
  contentType: text("content_type").notNull(),
  bytes: bytea("bytes").notNull(),
  /** Where they were read. */
  url: text("url").notNull(),
  recordedAt: recordedAt(),
});

// ---------------------------------------------------------------------------
// Groups about a place (design 2026-09-places-and-jurisdictions §4.8).
// ---------------------------------------------------------------------------

/**
 * A group that belongs to a place: Witikon's Quartierverein, a local fund
 * for a commune, a civic body for a canton. The group is about the place
 * without claiming to be its government; the place's page lists it, and
 * the people who live there find it.
 *
 * Written only when the group is founded from the place's page (or later by
 * the group's own decision), never inferred from a name: two groups may
 * share a name and a place, and only the founder says which one it is.
 */
export const organizationPlaces = pgTable(
  "organization_places",
  {
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    jurisdictionId: text("jurisdiction_id")
      .notNull()
      .references(() => jurisdictions.id),
    /** `home`: the place the group is for. More roles (a watchdog of, serving) come with their use. */
    role: text("role").notNull().default("home"),
    createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.organizationId, t.jurisdictionId] }),
    index("organization_places_jurisdiction_idx").on(t.jurisdictionId),
    check("organization_places_role_check", sql`${t.role} IN ('home')`),
  ],
);

/**
 * A group founded for a proposed place (design 2026-12-parallel-governance.md
 * §5, 2026-12-peaceful-change.md §5 D.1). The proposal is a fact about the
 * world, held in config by its slug (`src/lib/config/world/proposals.ts`);
 * the group is one of possibly many working for it, never the proposal
 * itself. Written when the group is founded from the proposal's page, never
 * inferred from a name.
 */
export const organizationProposals = pgTable(
  "organization_proposals",
  {
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    /** A slug of PROPOSALS; checked by the founding route, not by a foreign key (config is not a table). */
    proposalSlug: text("proposal_slug").notNull(),
    createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.organizationId, t.proposalSlug] }),
    index("organization_proposals_slug_idx").on(t.proposalSlug),
  ],
);
