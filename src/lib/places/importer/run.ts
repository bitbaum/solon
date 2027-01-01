/**
 * The importer framework (design §8.3): one run turns a retrieval of a source
 * into rows, or into a precise refusal.
 *
 *  1. snapshot the raw bytes under their sha256;
 *  2. parse with the adapter's schema (a format change fails loudly);
 *  3. map to the generic batch, keyed by identifiers;
 *  4. check it against config (unknown levels, schemes, metrics; tariffs;
 *     values outside a metric's plausible band are quarantined);
 *  5. in ONE transaction: sync the config registries, record the source, and
 *     apply the diff — insert, end, supersede, never delete;
 *  6. run the invariant engine on the resulting hierarchy; any problem rolls
 *     the whole run back.
 *
 * Every run is recorded in `place_import_runs`, failed ones included. A dry run
 * does all of it and rolls back, so it reports the exact diff.
 *
 * What a batch says replaces what the same source said before about the same
 * places: names, identifiers and relations of this source that the batch no
 * longer states are superseded, and so are its postcodes (a postcode source
 * states its whole directory) and its areas (a geometry source states every
 * area it draws, with the file they are drawn in) and its instruments. Facts are per period, so a batch that omits
 * an old period leaves it standing; a changed value supersedes the old one. Flows (so much from one
 * place to another in a period) are diffed exactly as facts are.
 * Places this source knew and the batch omits are reported, not ended: only a
 * source can say when a place ended.
 */
import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { makeGeometryRef } from "@bitbaum/geo-kit";
import type { CountryPack, PlacesConfig, Source } from "@/lib/config/places/schema";
import type { Database, Tx } from "@/lib/db/client";
import {
  areaAssertions,
  areas,
  facts,
  flows,
  instruments,
  jurisdictionIdentifiers,
  jurisdictionNames,
  jurisdictionRelations,
  jurisdictions,
  placeImportRuns,
  placePaths,
  placePostcodes,
  sources,
} from "@/lib/db/places-schema";
import { rowsOf } from "@/lib/db/rows";
import { ADAPTERS, type Adapter } from "../adapters";
import { hierarchyProblems } from "../invariants";
import { slugSegment } from "../slug";
import { hyphenated } from "../world-slug-redirects";
import { syncPlacesConfigIn } from "../sync-config";
import {
  importBatchSchema,
  refKey,
  type BatchJurisdiction,
  type ExternalRef,
  type ImportBatch,
} from "./batch";
import { defaultGeometryStore, type GeometryStore } from "./geometry-store";
import { COUNTRY_SCHEME } from "@/lib/config/places/identifier-schemes";
import { alreadyApplied, importerVersion, partialVersion } from "./applied";
import { sha256Hex, type SnapshotStore } from "./snapshots";
import { checkBatch } from "./validate";

export interface Retrieval {
  bytes: Uint8Array;
  url: string | null;
  retrievedAt: Date;
  /** The ISO date the fetched state begins, when the source's listing says. */
  validFrom?: string | null;
}

export interface ImportOptions {
  config: PlacesConfig;
  sourceKey: string;
  retrieval: Retrieval;
  snapshots: SnapshotStore;
  /** Where a batch's geometry file is published; beside the snapshots by default. */
  geometry?: GeometryStore;
  dryRun?: boolean;
  gitSha?: string | null;
  adapters?: ReadonlyMap<string, Adapter>;
}

export const CHANGE_KINDS = [
  "placesInserted",
  "placesUpdated",
  "placesMoved",
  "placesEnded",
  "namesInserted",
  "namesSuperseded",
  "identifiersInserted",
  "identifiersSuperseded",
  "relationsInserted",
  "relationsEnded",
  "relationsSuperseded",
  "factsInserted",
  "factsSuperseded",
  "flowsInserted",
  "flowsSuperseded",
  "postcodesInserted",
  "postcodesSuperseded",
  "areasInserted",
  "areasSuperseded",
  "instrumentsInserted",
  "instrumentsSuperseded",
] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];
export type ChangeCounts = Record<ChangeKind, number>;

export interface ImportReport {
  runId: string;
  status: "applied" | "dry_run" | "failed";
  /** The `sources` row of this retrieval; null for dry and failed runs. */
  sourceId: string | null;
  contentSha256: string | null;
  counts: ChangeCounts;
  quarantined: { fact: string; reason: string }[];
  /** Places this source stated before that the batch no longer mentions. */
  missingFromSource: string[];
  /** Rows the adapter left out on purpose, with why. */
  skipped: { row: string; reason: string }[];
  problems: string[];
  /**
   * The bytes are those of the source's last applied retrieval from the same address, read by
   * the same importer: nothing was parsed or written, and the run counts as applied.
   */
  unchanged?: boolean;
}

class RunFailed extends Error {
  constructor(readonly problems: string[]) {
    super(problems.join("; "));
  }
}
class DryRunDone extends Error {
  constructor(readonly outcome: ApplyOutcome) {
    super("dry run");
  }
}

interface ApplyOutcome {
  counts: ChangeCounts;
  missingFromSource: string[];
  /** Figures left out because their place is not held (a batch of figures only). */
  unresolved: { row: string; reason: string }[];
}

const noChanges = (): ChangeCounts =>
  Object.fromEntries(CHANGE_KINDS.map((kind) => [kind, 0])) as ChangeCounts;

/**
 * Rows a thousand at a time: Postgres takes at most 65,535 parameters a
 * statement, and five thousand places with five names each are well past it
 * (the world's subdivisions, 2026-11-12).
 */
function* batches<T>(rows: readonly T[], size = 1000): Generator<T[]> {
  for (let i = 0; i < rows.length; i += size) yield rows.slice(i, i + size);
}

/** JSON with sorted keys, so equal values compare equal. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  );

/** The kinds of change that move a place, after which the ancestors view is rebuilt. */
const HIERARCHY_CHANGES: readonly ChangeKind[] = [
  "placesInserted",
  "placesUpdated",
  "placesMoved",
  "placesEnded",
  "relationsInserted",
  "relationsEnded",
  "relationsSuperseded",
];

/** Rebuilds `place_ancestors`, through the function its owner defined (migration 0028). */
export async function refreshAncestors(db: Database | Tx): Promise<void> {
  await db.execute(sql`SELECT place_ancestors_refresh()`);
}

/** Writes a run's outcome onto its row in `place_import_runs`. */
async function recordRun(db: Database, report: ImportReport): Promise<void> {
  await db
    .update(placeImportRuns)
    .set({
      status: report.status,
      sourceId: report.sourceId,
      report: {
        ...(report.unchanged ? { unchanged: true } : {}),
        contentSha256: report.contentSha256,
        counts: report.counts,
        quarantined: report.quarantined,
        missingFromSource: report.missingFromSource,
        skipped: report.skipped,
        problems: report.problems,
      },
      finishedAt: new Date(),
    })
    .where(eq(placeImportRuns.id, report.runId));
}

export async function runImport(db: Database, options: ImportOptions): Promise<ImportReport> {
  const { config, sourceKey, retrieval, snapshots, dryRun = false } = options;
  const adapters = options.adapters ?? ADAPTERS;
  const [run] = await db
    .insert(placeImportRuns)
    .values({ sourceKey, status: "running", report: {} })
    .returning({ id: placeImportRuns.id });
  const report: ImportReport = {
    runId: run!.id,
    status: "failed",
    sourceId: null,
    contentSha256: null,
    counts: noChanges(),
    quarantined: [],
    missingFromSource: [],
    skipped: [],
    problems: [],
  };

  try {
    const source = config.sources.find((s) => s.key === sourceKey);
    if (!source) {
      throw new RunFailed([`source "${sourceKey}" is not in the source registry`]);
    }
    if (!config.licences.some((licence) => licence.spdx === source.licence)) {
      throw new RunFailed([
        `licence "${source.licence}" is not on the licence policy; the importer does not run`,
      ]);
    }
    const adapter = adapters.get(source.adapter);
    if (!adapter) {
      throw new RunFailed([`no adapter "${source.adapter}" for source "${sourceKey}"`]);
    }

    const sha = sha256Hex(retrieval.bytes);
    report.contentSha256 = sha;
    const version = importerVersion(adapter, source);
    // Kept even when nothing else is: the bytes behind every recorded reading stay readable.
    const snapshotKey = await snapshots.put(sha, retrieval.bytes);
    // Bytes already applied, by the same importer: say so and stop. Most scheduled fetches
    // find their publisher's figures as they were; parsing, diffing and writing them again
    // cost a transaction, a registry sync and a refresh of the places' ancestors each time.
    if (!dryRun && !adapter.publishesFiles) {
      const [last] = await db
        .select({
          id: sources.id,
          url: sources.url,
          sha256: sources.contentSha256,
          importerVersion: sources.importerVersion,
        })
        .from(sources)
        .where(
          and(
            eq(sources.sourceKey, sourceKey),
            // An adapter whose retrievals are parts compares each with its own last reading;
            // one whose retrievals are editions compares with the source's latest of any.
            adapter.independentRetrievals
              ? retrieval.url === null
                ? isNull(sources.url)
                : eq(sources.url, retrieval.url)
              : undefined,
          ),
        )
        .orderBy(desc(sources.retrievedAt))
        .limit(1);
      if (last && last.url === retrieval.url && alreadyApplied(last, sha, version)) {
        report.status = "applied";
        report.sourceId = last.id;
        report.unchanged = true;
        await recordRun(db, report);
        return report;
      }
    }

    const decoded = adapter.decode
      ? adapter.decode(retrieval.bytes)
      : (JSON.parse(new TextDecoder().decode(retrieval.bytes)) as unknown);
    const parsed = adapter.schema.safeParse(decoded);
    if (!parsed.success) {
      throw new RunFailed(
        parsed.error.issues
          .slice(0, 20)
          .map((issue) => `format: ${issue.path.join(".") || "(root)"}: ${issue.message}`),
      );
    }
    const adapterOptions = adapter.options
      ? adapter.options.safeParse(source.options)
      : { success: true as const, data: undefined };
    if (!adapterOptions.success) {
      throw new RunFailed(
        adapterOptions.error.issues.map(
          (issue) => `source options: ${issue.path.join(".") || "(root)"}: ${issue.message}`,
        ),
      );
    }
    const pack = config.packs.find((p) => p.key === source.packs[0]);
    const batch = importBatchSchema.parse(
      adapter.map(parsed.data, {
        source,
        pack,
        options: adapterOptions.data,
        retrieval: { url: retrieval.url, validFrom: retrieval.validFrom ?? null },
        skip: (row, reason) => report.skipped.push({ row, reason }),
      }),
    );
    const check = checkBatch(batch, config, sourceKey);
    report.quarantined = check.quarantined.map(({ fact, reason }) => ({
      fact: `${refKey(fact.jurisdiction)} ${fact.metricKey} ${fact.validFrom}`,
      reason,
    }));
    report.quarantined.push(
      ...check.quarantinedFlows.map(({ flow, reason }) => ({
        fact: `${refKey(flow.from)} > ${refKey(flow.to)} ${flow.metricKey} ${flow.validFrom}`,
        reason,
      })),
    );
    if (check.problems.length > 0) {
      throw new RunFailed(check.problems);
    }
    const batchPack = config.packs.find((p) => p.key === check.batch.pack)!;
    // Published before the rows that point into it, so no reference ever dangles.
    const geometrySha = check.batch.geometry
      ? sha256Hex(new TextEncoder().encode(check.batch.geometry.topology))
      : null;
    if (check.batch.geometry && geometrySha && !dryRun) {
      await (options.geometry ?? defaultGeometryStore()).put(
        geometrySha,
        check.batch.geometry.topology,
      );
    }

    const outcome = await db
      .transaction(async (tx) => {
        await syncPlacesConfigIn(tx, config, { gitSha: options.gitSha });
        const [sourceRow] = await tx
          .insert(sources)
          .values({
            sourceKey,
            retrievedAt: retrieval.retrievedAt,
            url: retrieval.url,
            contentSha256: sha,
            snapshotKey,
            importerVersion: version,
            licenceSpdx: source.licence,
          })
          .returning();
        const applied = await applyBatch(
          tx,
          config,
          batchPack,
          source,
          check.batch,
          sourceRow!.id,
          geometrySha,
        );
        const problems = await packInvariants(tx, batchPack);
        if (problems.length > 0) {
          throw new RunFailed(problems);
        }
        if (dryRun) {
          throw new DryRunDone(applied);
        }
        // Where places sit is derived from the relations just written (migration 0025), so the view
        // is rebuilt when they or the places changed, and only then: a batch of figures moves no
        // place. (A relation that starts or ends on a later day is caught by the daily rebuild in
        // the import queue.) Through a function: only the view's owner may refresh it, and the
        // importer is not the migrating role (0027).
        if (HIERARCHY_CHANGES.some((kind) => applied.counts[kind] > 0)) {
          await refreshAncestors(tx);
        }
        if (applied.unresolved.length > 0) {
          await tx
            .update(sources)
            .set({ importerVersion: partialVersion(version) })
            .where(eq(sources.id, sourceRow!.id));
        }
        report.sourceId = sourceRow!.id;
        return applied;
      })
      .catch((error: unknown) => {
        if (error instanceof DryRunDone) {
          return error.outcome;
        }
        throw error;
      });
    report.counts = outcome.counts;
    report.missingFromSource = outcome.missingFromSource;
    report.skipped.push(...outcome.unresolved);
    report.status = dryRun ? "dry_run" : "applied";
  } catch (error) {
    report.status = "failed";
    report.sourceId = null;
    report.problems =
      error instanceof RunFailed
        ? error.problems
        : [error instanceof Error ? describeDbError(error) : String(error)];
  }

  await recordRun(db, report);
  return report;
}

/** The database's own words for a refused write, when it has them. */
function describeDbError(error: Error): string {
  const cause = (error as { cause?: { message?: string; constraint?: string } }).cause;
  if (cause?.constraint) {
    return `the database refused it (${cause.constraint}): ${cause.message ?? error.message}`;
  }
  return cause?.message ?? error.message;
}

/** The name a place's path segment is built from: its own name, in the pack's languages first. */
function slugName(place: BatchJurisdiction, pack: CountryPack): { name: string; locale: string } {
  const own = place.names.filter((n) => n.nameType === "self" && n.validTo === null);
  const pathLocale = pack.slug.locale;
  if (pathLocale) {
    const current = place.names.filter((n) => n.locale === pathLocale && n.validTo === null);
    const name = current.find((n) => n.nameType === "self") ?? current[0];
    if (name) return name;
  }
  for (const locale of pack.defaultLocales) {
    const name = own.find((n) => n.locale === locale);
    if (name) {
      return name;
    }
  }
  return own[0] ?? place.names[0]!;
}

async function resolveRefs(tx: Tx, refs: ExternalRef[]): Promise<Map<string, string>> {
  const resolved = new Map<string, string>();
  if (refs.length === 0) {
    return resolved;
  }
  const wanted = new Set(refs.map(refKey));
  const rows = await tx
    .select({
      scheme: jurisdictionIdentifiers.scheme,
      value: jurisdictionIdentifiers.value,
      jurisdictionId: jurisdictionIdentifiers.jurisdictionId,
    })
    .from(jurisdictionIdentifiers)
    .where(
      and(
        inArray(jurisdictionIdentifiers.scheme, [...new Set(refs.map((r) => r.scheme))]),
        inArray(jurisdictionIdentifiers.value, [...new Set(refs.map((r) => r.value))]),
        isNull(jurisdictionIdentifiers.supersededAt),
      ),
    );
  for (const row of rows) {
    if (wanted.has(refKey(row))) {
      resolved.set(refKey(row), row.jurisdictionId);
    }
  }
  return resolved;
}

async function applyBatch(
  tx: Tx,
  config: PlacesConfig,
  pack: CountryPack,
  source: Source,
  stated: ImportBatch,
  sourceId: string,
  geometrySha: string | null,
): Promise<ApplyOutcome> {
  const counts = noChanges();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  let batch = stated;
  const ids = await resolveRefs(tx, [
    ...batch.jurisdictions.flatMap((j) => [j.ref, ...j.identifiers]),
    ...batch.relations.flatMap((r) => [r.from, r.to]),
    ...batch.facts.map((f) => f.jurisdiction),
    ...batch.flows.flatMap((f) => [f.from, f.to]),
    ...batch.postcodes.map((p) => p.place),
    ...batch.areas.map((a) => a.place),
    ...batch.instruments.map((i) => i.place),
    ...batch.jurisdictions.flatMap((j) => j.names.flatMap((n) => (n.usedBy ? [n.usedBy] : []))),
  ]);
  const idOf = (ref: ExternalRef, where: string): string => {
    const id = ids.get(refKey(ref));
    if (!id) {
      throw new RunFailed([`${where}: no place is known by ${refKey(ref)}`]);
    }
    return id;
  };

  // --- Places another pack holds. A pack that `yields` (the world pack) holds a country only
  // until a pack of its own states it: the place then moves here, keeping its id, its figures and
  // its old path. A batch of a yielding pack leaves alone a place another pack now holds, and the
  // places it states under it, so a world file not yet regenerated cannot take a country back.
  const yielding = new Set(config.packs.filter((p) => p.yields).map((p) => p.key));
  const packOf = new Map<string, string | null>();
  const resolvedIds = [
    ...new Set([
      ...batch.jurisdictions.flatMap((j) => ids.get(refKey(j.ref)) ?? []),
      ...batch.relations.flatMap((r) => ids.get(refKey(r.to)) ?? []),
    ]),
  ];
  for (const part of batches(resolvedIds)) {
    for (const row of await tx
      .select({ id: jurisdictions.id, countryPack: jurisdictions.countryPack })
      .from(jurisdictions)
      .where(inArray(jurisdictions.id, part))) {
      packOf.set(row.id, row.countryPack);
    }
  }
  const heldBy = (place: BatchJurisdiction) => {
    const id = ids.get(refKey(place.ref));
    return id === undefined ? undefined : packOf.get(id);
  };
  const moving = new Set(
    batch.jurisdictions.flatMap((j) => {
      const from = heldBy(j);
      return from && from !== pack.key && yielding.has(from) ? [refKey(j.ref)] : [];
    }),
  );
  if (pack.yields) {
    const elsewhere = (ref: ExternalRef) => {
      const id = ids.get(refKey(ref));
      const holder = id === undefined ? undefined : packOf.get(id);
      return Boolean(holder && holder !== pack.key);
    };
    const leave = new Set([
      ...batch.jurisdictions.flatMap((j) => (elsewhere(j.ref) ? [refKey(j.ref)] : [])),
      // A place stated under one another pack holds (a subdivision file naming the country only
      // as a parent).
      ...batch.relations.flatMap((r) =>
        r.relation === "part_of" && r.validTo === null && elsewhere(r.to) ? [refKey(r.from)] : [],
      ),
    ]);
    // And what the batch states under them, however deep.
    const parentOf = new Map(
      batch.relations
        .filter((r) => r.relation === "part_of" && r.validTo === null)
        .map((r) => [refKey(r.from), refKey(r.to)]),
    );
    for (let grew = leave.size > 0; grew;) {
      grew = false;
      for (const j of batch.jurisdictions) {
        const key = refKey(j.ref);
        const parent = parentOf.get(key);
        if (!leave.has(key) && parent && leave.has(parent)) {
          leave.add(key);
          grew = true;
        }
      }
    }
    if (leave.size > 0) {
      batch = {
        ...batch,
        jurisdictions: batch.jurisdictions.filter((j) => !leave.has(refKey(j.ref))),
        relations: batch.relations.filter(
          (r) => !leave.has(refKey(r.from)) && !leave.has(refKey(r.to)),
        ),
      };
    }
  }

  // --- Places: new ones get a row, a path and their identifier. ---
  // The current parent, or for a place that has ended, the last one it had.
  const currentParent = new Map(
    batch.relations
      .filter((r) => r.relation === "part_of")
      .sort((a, b) => (a.validTo ?? "9999").localeCompare(b.validTo ?? "9999"))
      .map((r) => [refKey(r.from), r.to]),
  );
  const byRef = new Map(batch.jurisdictions.map((j) => [refKey(j.ref), j]));
  const paths = new Map<string, string>();
  const takenPaths = new Set<string>();
  const pathOf = async (place: BatchJurisdiction, depth = 0): Promise<string> => {
    const key = refKey(place.ref);
    const known = paths.get(key);
    if (known) {
      return known;
    }
    if (depth > pack.levels.length) {
      throw new RunFailed([`place ${key}: its parents loop`]);
    }
    let parentPath: string | null = null;
    const parentRef = currentParent.get(key);
    if (parentRef) {
      // A parent moving here takes its path from this batch, not from the pack it leaves.
      const recordedParent = moving.has(refKey(parentRef)) ? undefined : ids.get(refKey(parentRef));
      const parentInBatch = byRef.get(refKey(parentRef));
      if (recordedParent) {
        const [row] = await tx
          .select({ slugPath: jurisdictions.slugPath })
          .from(jurisdictions)
          .where(eq(jurisdictions.id, recordedParent));
        parentPath = row?.slugPath ?? null;
      } else if (parentInBatch) {
        parentPath = await pathOf(parentInBatch, depth + 1);
      } else {
        throw new RunFailed([`place ${key}: no place is known by ${refKey(parentRef)}`]);
      }
    }
    const named = slugName(place, pack);
    const segment =
      slugSegment(named.name, pack.slug.transliterate, named.locale) ??
      slugSegment(place.ref.value, true) ??
      place.ref.value;
    const isRoot = pack.levels.some(
      (l) => l.key === place.levelKey && l.parent === null && !l.overlaps,
    );
    let path = isRoot ? pack.key : `${parentPath ?? pack.key}/${segment}`;
    if (takenPaths.has(path)) {
      path = `${path}-${slugSegment(place.ref.value, true) ?? place.ref.value}`;
    }
    takenPaths.add(path);
    paths.set(key, path);
    return path;
  };

  const existingPaths = new Set(
    (
      await tx
        .select({ slugPath: jurisdictions.slugPath })
        .from(jurisdictions)
        .where(eq(jurisdictions.countryPack, pack.key))
    ).flatMap((r) => (r.slugPath ? [r.slugPath] : [])),
  );
  for (const path of existingPaths) {
    takenPaths.add(path);
  }

  const moved: { id: string; from: string }[] = [];
  for (const place of batch.jurisdictions) {
    const key = refKey(place.ref);
    const existingId = ids.get(key);
    if (existingId && moving.has(key)) {
      const from = packOf.get(existingId)!;
      const path = await pathOf(place);
      await tx
        .update(jurisdictions)
        .set({
          countryPack: pack.key,
          slugPath: path,
          levelKey: place.levelKey,
          validFrom: place.validFrom,
          validTo: place.validTo,
        })
        .where(eq(jurisdictions.id, existingId));
      await moveCanonicalPath(tx, existingId, path);
      // Its parents as other sources stated them go: its new pack's sources state its parent now
      // (this batch, for one it states; the relations below are this source's alone).
      await tx
        .update(jurisdictionRelations)
        .set({ supersededAt: now })
        .where(
          and(
            eq(jurisdictionRelations.fromId, existingId),
            eq(jurisdictionRelations.relation, "part_of"),
            isNull(jurisdictionRelations.supersededAt),
            sql`${jurisdictionRelations.sourceId} NOT IN (
              SELECT id FROM sources WHERE source_key = ${source.key})`,
          ),
        );
      moved.push({ id: existingId, from });
      counts.placesMoved += 1;
      continue;
    }
    if (existingId) {
      const [row] = await tx.select().from(jurisdictions).where(eq(jurisdictions.id, existingId));
      if (
        row &&
        (row.levelKey !== place.levelKey ||
          row.validFrom !== place.validFrom ||
          row.validTo !== place.validTo)
      ) {
        await tx
          .update(jurisdictions)
          .set({ levelKey: place.levelKey, validFrom: place.validFrom, validTo: place.validTo })
          .where(eq(jurisdictions.id, existingId));
        counts.placesUpdated += 1;
      }
      continue;
    }
    // A new place's path is fixed when it is first recorded, so links to it hold.
    const path = await pathOf(place);
    const [row] = await tx
      .insert(jurisdictions)
      .values({
        origin: "state",
        countryPack: pack.key,
        levelKey: place.levelKey,
        slugPath: path,
        validFrom: place.validFrom,
        validTo: place.validTo,
      })
      .returning({ id: jurisdictions.id });
    ids.set(key, row!.id);
    counts.placesInserted += 1;
  }
  const placeIds = batch.jurisdictions.map((j) => ids.get(refKey(j.ref))!);

  // What the pack it left held under a moved place, and this batch does not state, ends today:
  // the new pack's own places take over. One it states later moves here and is current again.
  const stating = new Set(placeIds);
  for (const { id, from } of moved) {
    const below = rowsOf<{ id: string }>(
      await tx.execute(sql`
        WITH RECURSIVE below(id) AS (
          SELECT r.from_id FROM jurisdiction_relations r
          JOIN jurisdictions j ON j.id = r.from_id AND j.country_pack = ${from}
          WHERE r.to_id = ${id} AND r.relation = 'part_of'
            AND r.superseded_at IS NULL AND r.valid_to IS NULL
          UNION
          SELECT r.from_id FROM jurisdiction_relations r
          JOIN below b ON r.to_id = b.id
          JOIN jurisdictions j ON j.id = r.from_id AND j.country_pack = ${from}
          WHERE r.relation = 'part_of' AND r.superseded_at IS NULL AND r.valid_to IS NULL
        )
        SELECT id FROM below`),
    )
      .map((r) => r.id)
      .filter((placeId) => !stating.has(placeId));
    for (const part of batches(below)) {
      // A place cannot end before it began: one that began today ends tomorrow.
      const ended = await tx
        .update(jurisdictions)
        .set({
          validTo: sql`CASE WHEN ${jurisdictions.validFrom} >= ${today}::date
            THEN ${jurisdictions.validFrom} + 1 ELSE ${today}::date END`,
        })
        .where(and(inArray(jurisdictions.id, part), isNull(jurisdictions.validTo)))
        .returning({ id: jurisdictions.id });
      await tx
        .update(jurisdictionRelations)
        .set({
          validTo: sql`CASE WHEN ${jurisdictionRelations.validFrom} >= ${today}::date
            THEN ${jurisdictionRelations.validFrom} + 1 ELSE ${today}::date END`,
        })
        .where(
          and(
            inArray(jurisdictionRelations.fromId, part),
            isNull(jurisdictionRelations.validTo),
            isNull(jurisdictionRelations.supersededAt),
          ),
        );
      counts.placesEnded += ended.length;
    }
  }

  // --- Identifiers: what this source states replaces what it stated before. ---
  const currentIdentifiers = await tx
    .select({
      id: jurisdictionIdentifiers.id,
      jurisdictionId: jurisdictionIdentifiers.jurisdictionId,
      scheme: jurisdictionIdentifiers.scheme,
      value: jurisdictionIdentifiers.value,
      validFrom: jurisdictionIdentifiers.validFrom,
      validTo: jurisdictionIdentifiers.validTo,
      sourceKey: sources.sourceKey,
    })
    .from(jurisdictionIdentifiers)
    .innerJoin(sources, eq(sources.id, jurisdictionIdentifiers.sourceId))
    .where(
      and(
        inArray(jurisdictionIdentifiers.jurisdictionId, placeIds),
        isNull(jurisdictionIdentifiers.supersededAt),
      ),
    );
  const identifierKey = (r: {
    jurisdictionId: string;
    scheme: string;
    value: string;
    validFrom: string | null;
    validTo: string | null;
  }) => canonical([r.jurisdictionId, r.scheme, r.value, r.validFrom, r.validTo]);
  const wantedIdentifiers = batch.jurisdictions.flatMap((place) => {
    const jurisdictionId = ids.get(refKey(place.ref))!;
    const extra = place.identifiers.map((i) => ({ jurisdictionId, ...i }));
    const own = extra.some((i) => i.scheme === place.ref.scheme && i.value === place.ref.value)
      ? []
      : [{ jurisdictionId, ...place.ref, validFrom: place.validFrom, validTo: null }];
    return [...own, ...extra];
  });
  const wantedIdentifierKeys = new Set(wantedIdentifiers.map(identifierKey));
  const haveIdentifierKeys = new Set(currentIdentifiers.map(identifierKey));
  const staleIdentifiers = currentIdentifiers.filter(
    (r) => r.sourceKey === source.key && !wantedIdentifierKeys.has(identifierKey(r)),
  );
  if (staleIdentifiers.length > 0) {
    await tx
      .update(jurisdictionIdentifiers)
      .set({ supersededAt: now })
      .where(
        inArray(
          jurisdictionIdentifiers.id,
          staleIdentifiers.map((r) => r.id),
        ),
      );
    counts.identifiersSuperseded += staleIdentifiers.length;
  }
  const newIdentifiers = wantedIdentifiers.filter((r) => !haveIdentifierKeys.has(identifierKey(r)));
  if (newIdentifiers.length > 0) {
    for (const rows of batches(newIdentifiers.map((r) => ({ ...r, sourceId })))) {
      await tx.insert(jurisdictionIdentifiers).values(rows);
    }
    counts.identifiersInserted += newIdentifiers.length;
  }

  // --- Names: attributed to this source; what it no longer states is superseded. ---
  const currentNames = await tx
    .select({
      id: jurisdictionNames.id,
      jurisdictionId: jurisdictionNames.jurisdictionId,
      locale: jurisdictionNames.locale,
      script: jurisdictionNames.script,
      name: jurisdictionNames.name,
      nameType: jurisdictionNames.nameType,
      usedById: jurisdictionNames.usedById,
      validFrom: jurisdictionNames.validFrom,
      validTo: jurisdictionNames.validTo,
    })
    .from(jurisdictionNames)
    .innerJoin(sources, eq(sources.id, jurisdictionNames.sourceId))
    .where(
      and(
        inArray(jurisdictionNames.jurisdictionId, placeIds),
        eq(sources.sourceKey, source.key),
        isNull(jurisdictionNames.supersededAt),
      ),
    );
  const nameKey = (r: {
    jurisdictionId: string;
    locale: string;
    script: string | null;
    name: string;
    nameType: string;
    usedById: string | null;
    validFrom: string | null;
    validTo: string | null;
  }) =>
    canonical([
      r.jurisdictionId,
      r.locale,
      r.script,
      r.name,
      r.nameType,
      r.usedById,
      r.validFrom,
      r.validTo,
    ]);
  const wantedNames = batch.jurisdictions.flatMap((place) =>
    place.names.map((n) => ({
      jurisdictionId: ids.get(refKey(place.ref))!,
      locale: n.locale,
      script: n.script,
      name: n.name,
      nameType: n.nameType,
      usedById: n.usedBy ? idOf(n.usedBy, `name "${n.name}"`) : null,
      validFrom: n.validFrom,
      validTo: n.validTo,
    })),
  );
  const wantedNameKeys = new Set(wantedNames.map(nameKey));
  const haveNameKeys = new Set(currentNames.map(nameKey));
  const staleNames = currentNames.filter((r) => !wantedNameKeys.has(nameKey(r)));
  if (staleNames.length > 0) {
    await tx
      .update(jurisdictionNames)
      .set({ supersededAt: now })
      .where(
        inArray(
          jurisdictionNames.id,
          staleNames.map((r) => r.id),
        ),
      );
    counts.namesSuperseded += staleNames.length;
  }
  const newNames = wantedNames.filter((r) => !haveNameKeys.has(nameKey(r)));
  if (newNames.length > 0) {
    for (const rows of batches(newNames.map((r) => ({ ...r, sourceId })))) {
      await tx.insert(jurisdictionNames).values(rows);
    }
    counts.namesInserted += newNames.length;
  }

  // --- Relations: end or supersede first, so "one current parent" holds throughout. ---
  // A source may state relations of places it does not list (a register of mergers).
  const relationScope = [
    ...new Set([
      ...placeIds,
      ...batch.relations.map((r) => idOf(r.from, `relation ${r.relation}`)),
    ]),
  ];
  const currentRelations = await tx
    .select({
      id: jurisdictionRelations.id,
      fromId: jurisdictionRelations.fromId,
      toId: jurisdictionRelations.toId,
      relation: jurisdictionRelations.relation,
      validFrom: jurisdictionRelations.validFrom,
      validTo: jurisdictionRelations.validTo,
    })
    .from(jurisdictionRelations)
    .innerJoin(sources, eq(sources.id, jurisdictionRelations.sourceId))
    .where(
      and(
        inArray(jurisdictionRelations.fromId, relationScope),
        eq(sources.sourceKey, source.key),
        isNull(jurisdictionRelations.supersededAt),
      ),
    );
  const relationKey = (r: {
    fromId: string;
    toId: string;
    relation: string;
    validFrom: string | null;
  }) => canonical([r.fromId, r.toId, r.relation, r.validFrom]);
  const wantedRelations = batch.relations.map((r) => ({
    fromId: idOf(r.from, `relation ${r.relation}`),
    toId: idOf(r.to, `relation ${r.relation}`),
    relation: r.relation,
    validFrom: r.validFrom,
    validTo: r.validTo,
  }));
  const wantedByKey = new Map(wantedRelations.map((r) => [relationKey(r), r]));
  const haveByKey = new Map(currentRelations.map((r) => [relationKey(r), r]));
  for (const have of currentRelations) {
    const want = wantedByKey.get(relationKey(have));
    if (!want) {
      await tx
        .update(jurisdictionRelations)
        .set({ supersededAt: now })
        .where(eq(jurisdictionRelations.id, have.id));
      counts.relationsSuperseded += 1;
    } else if (want.validTo !== have.validTo) {
      if (have.validTo === null) {
        await tx
          .update(jurisdictionRelations)
          .set({ validTo: want.validTo })
          .where(eq(jurisdictionRelations.id, have.id));
        counts.relationsEnded += 1;
      } else {
        await tx
          .update(jurisdictionRelations)
          .set({ supersededAt: now })
          .where(eq(jurisdictionRelations.id, have.id));
        haveByKey.delete(relationKey(have));
        counts.relationsSuperseded += 1;
      }
    }
  }
  const newRelations = wantedRelations.filter((r) => !haveByKey.has(relationKey(r)));
  if (newRelations.length > 0) {
    for (const rows of batches(newRelations.map((r) => ({ ...r, sourceId })))) {
      await tx.insert(jurisdictionRelations).values(rows);
    }
    counts.relationsInserted += newRelations.length;
  }

  // --- Facts: per period; a changed value supersedes, it never overwrites. ---
  // A batch of figures alone (a publisher's series for every country) states nothing about
  // places: a figure for a country not held here is left out and reported, so one country not
  // yet loaded never stops the others, and the retrieval is read again on the next run (see
  // `partialVersion`). Any other unknown place is still a problem that fails the run: a mistyped
  // commune number in a hand-kept table must not pass as applied. A batch that also states
  // places keeps the rule that every figure's place is known.
  const factsOnly =
    batch.jurisdictions.length === 0 &&
    batch.relations.length === 0 &&
    batch.postcodes.length === 0 &&
    batch.areas.length === 0 &&
    batch.instruments.length === 0;
  const notHeld = new Map<string, number>();
  const placedFacts = factsOnly
    ? batch.facts.filter((f) => {
        const key = refKey(f.jurisdiction);
        if (ids.has(key) || f.jurisdiction.scheme !== COUNTRY_SCHEME) return true;
        notHeld.set(key, (notHeld.get(key) ?? 0) + 1);
        return false;
      })
    : batch.facts;
  // The same for what moves between two places: a flow with an end in a country not held here.
  const placedFlows = factsOnly
    ? batch.flows.filter((f) => {
        const missing = [f.from, f.to].filter(
          (ref) => !ids.has(refKey(ref)) && ref.scheme === COUNTRY_SCHEME,
        );
        for (const ref of missing) notHeld.set(refKey(ref), (notHeld.get(refKey(ref)) ?? 0) + 1);
        return missing.length === 0;
      })
    : batch.flows;
  // One line a place, however many of its figures were left out.
  const unresolved = [...notHeld].map(([place, n]) => ({
    row: place,
    reason: `no place here is known by this identifier; ${n} figure${n === 1 ? "" : "s"} left out`,
  }));
  // Read only the metrics this batch states: a place holds figures from many sources, and one
  // indicator for every country must not load every country's every series to compare.
  const metrics = new Map(config.metrics.map((m) => [m.key, m]));
  const factIds = [...new Set(placedFacts.map((f) => idOf(f.jurisdiction, `fact ${f.metricKey}`)))];
  const factMetrics = [...new Set(placedFacts.map((f) => f.metricKey))];
  const currentFacts: (typeof facts.$inferSelect)[] = [];
  for (const ids of batches(factIds)) {
    const held = await tx
      .select()
      .from(facts)
      .where(
        and(
          inArray(facts.jurisdictionId, ids),
          inArray(facts.metricKey, factMetrics),
          isNull(facts.supersededAt),
        ),
      );
    // One at a time: a batch of places can hold more figures than a call takes arguments
    // (every commune's result of every vote), and spreading them overflows the stack.
    for (const fact of held) currentFacts.push(fact);
  }
  const factKey = (r: {
    jurisdictionId: string;
    metricKey: string;
    variant: string | null;
    validFrom: string;
  }) => canonical([r.jurisdictionId, r.metricKey, r.variant, r.validFrom]);
  const haveFacts = new Map(currentFacts.map((r) => [factKey(r), r]));
  const supersededFacts: string[] = [];
  const newFacts: (typeof facts.$inferInsert)[] = [];
  for (const fact of placedFacts) {
    const row = {
      jurisdictionId: idOf(fact.jurisdiction, `fact ${fact.metricKey}`),
      metricKey: fact.metricKey,
      variant: fact.variant,
      validFrom: fact.validFrom,
      validTo: fact.validTo,
      valueNumeric: typeof fact.value === "number" ? String(fact.value) : null,
      valueJson: typeof fact.value === "number" ? null : fact.value,
      currency: typeof fact.value === "number" ? null : fact.value.currency,
      unit: metrics.get(fact.metricKey)?.unit ?? null,
      quality: fact.quality,
      publisherFlag: fact.publisherFlag,
    };
    const have = haveFacts.get(factKey(row));
    if (have) {
      const same =
        have.validTo === row.validTo &&
        have.currency === row.currency &&
        // A figure turning from provisional to final is a revision, kept as one.
        have.quality === row.quality &&
        have.publisherFlag === row.publisherFlag &&
        (row.valueNumeric !== null
          ? have.valueNumeric !== null && Number(have.valueNumeric) === Number(row.valueNumeric)
          : canonical(have.valueJson) === canonical(row.valueJson));
      if (same) {
        continue;
      }
      supersededFacts.push(have.id);
    }
    newFacts.push({ ...row, sourceId, method: "imported" });
  }
  // The old row first, then its successor: one current figure per place, metric and period.
  for (const ids of batches(supersededFacts)) {
    await tx.update(facts).set({ supersededAt: now }).where(inArray(facts.id, ids));
  }
  counts.factsSuperseded += supersededFacts.length;
  for (const rows of batches(newFacts)) {
    await tx.insert(facts).values(rows);
  }
  counts.factsInserted += newFacts.length;

  // --- Flows: as facts. Per pair of places, metric and period; a changed count supersedes. ---
  const flowRows = placedFlows.map((flow) => ({
    fromJurisdictionId: idOf(flow.from, `flow ${flow.metricKey}`),
    toJurisdictionId: idOf(flow.to, `flow ${flow.metricKey}`),
    metricKey: flow.metricKey,
    validFrom: flow.validFrom,
    validTo: flow.validTo,
    valueNumeric: String(flow.value),
    unit: metrics.get(flow.metricKey)?.unit ?? null,
    currency: flow.currency,
    quality: flow.quality,
    publisherFlag: flow.publisherFlag,
  }));
  const flowKey = (r: {
    fromJurisdictionId: string;
    toJurisdictionId: string;
    metricKey: string;
    validFrom: string;
  }) => `${r.fromJurisdictionId} ${r.toJurisdictionId} ${r.metricKey} ${r.validFrom}`;
  // Read by where they leave from, through the key's own index, and only the metrics stated.
  const flowMetrics = [...new Set(flowRows.map((f) => f.metricKey))];
  const haveFlows = new Map<string, Omit<(typeof flowRows)[number], "unit"> & { id: string }>();
  for (const origins of batches([...new Set(flowRows.map((f) => f.fromJurisdictionId))], 200)) {
    const held = await tx
      .select({
        id: flows.id,
        fromJurisdictionId: flows.fromJurisdictionId,
        toJurisdictionId: flows.toJurisdictionId,
        metricKey: flows.metricKey,
        validFrom: flows.validFrom,
        validTo: flows.validTo,
        valueNumeric: flows.valueNumeric,
        currency: flows.currency,
        quality: flows.quality,
        publisherFlag: flows.publisherFlag,
      })
      .from(flows)
      .where(
        and(
          inArray(flows.fromJurisdictionId, origins),
          inArray(flows.metricKey, flowMetrics),
          isNull(flows.supersededAt),
        ),
      );
    for (const row of held) haveFlows.set(flowKey(row), row);
  }
  const supersededFlows: string[] = [];
  const newFlows: (typeof flows.$inferInsert)[] = [];
  for (const row of flowRows) {
    const have = haveFlows.get(flowKey(row));
    if (have) {
      if (
        have.validTo === row.validTo &&
        have.currency === row.currency &&
        have.quality === row.quality &&
        have.publisherFlag === row.publisherFlag &&
        Number(have.valueNumeric) === Number(row.valueNumeric)
      ) {
        continue;
      }
      supersededFlows.push(have.id);
    }
    newFlows.push({ ...row, sourceId, method: "imported" });
  }
  for (const ids of batches(supersededFlows)) {
    await tx.update(flows).set({ supersededAt: now }).where(inArray(flows.id, ids));
  }
  counts.flowsSuperseded += supersededFlows.length;
  for (const rows of batches(newFlows)) {
    await tx.insert(flows).values(rows);
  }
  counts.flowsInserted += newFlows.length;

  // --- Postcodes: the source's whole directory; what it no longer states is superseded. ---
  const currentPostcodes = await tx
    .select({
      id: placePostcodes.id,
      postcode: placePostcodes.postcode,
      locality: placePostcodes.locality,
      jurisdictionId: placePostcodes.jurisdictionId,
      share: placePostcodes.share,
      validFrom: placePostcodes.validFrom,
      validTo: placePostcodes.validTo,
    })
    .from(placePostcodes)
    .innerJoin(sources, eq(sources.id, placePostcodes.sourceId))
    .where(and(eq(sources.sourceKey, source.key), isNull(placePostcodes.supersededAt)));
  const postcodeKey = (r: {
    postcode: string;
    locality: string;
    jurisdictionId: string;
    validFrom: string | null;
  }) => canonical([r.postcode, r.locality, r.jurisdictionId, r.validFrom]);
  const wantedPostcodes = new Map(
    batch.postcodes.map((p) => {
      const row = {
        packKey: pack.key,
        postcode: p.postcode,
        locality: p.locality,
        jurisdictionId: idOf(p.place, `postcode ${p.postcode}`),
        share: p.share === null ? null : String(p.share),
        validFrom: p.validFrom,
        validTo: p.validTo,
      };
      return [postcodeKey(row), row] as const;
    }),
  );
  for (const have of currentPostcodes) {
    const want = wantedPostcodes.get(postcodeKey(have));
    const same =
      want !== undefined &&
      want.validTo === have.validTo &&
      (want.share === null ? have.share === null : Number(have.share) === Number(want.share));
    if (same) {
      wantedPostcodes.delete(postcodeKey(have));
      continue;
    }
    await tx
      .update(placePostcodes)
      .set({ supersededAt: now })
      .where(eq(placePostcodes.id, have.id));
    counts.postcodesSuperseded += 1;
  }
  if (wantedPostcodes.size > 0) {
    const rows = [...wantedPostcodes.values()].map((r) => ({ ...r, sourceId }));
    // A national directory is thousands of rows; batched under the parameter limit.
    for (let i = 0; i < rows.length; i += 1000) {
      await tx.insert(placePostcodes).values(rows.slice(i, i + 1000));
    }
    counts.postcodesInserted += rows.length;
  }

  await applyAreas(tx, source, batch, sourceId, geometrySha, idOf, counts, now);
  await applyInstruments(tx, source, batch, sourceId, idOf, counts, now);

  // --- Current places this source knew and no longer mentions: reported, never ended here. ---
  const known = await tx
    .selectDistinct({
      jurisdictionId: jurisdictionIdentifiers.jurisdictionId,
      slugPath: jurisdictions.slugPath,
    })
    .from(jurisdictionIdentifiers)
    .innerJoin(sources, eq(sources.id, jurisdictionIdentifiers.sourceId))
    .innerJoin(jurisdictions, eq(jurisdictions.id, jurisdictionIdentifiers.jurisdictionId))
    .where(
      and(
        eq(sources.sourceKey, source.key),
        isNull(jurisdictionIdentifiers.supersededAt),
        eq(jurisdictions.origin, "state"),
        isNull(jurisdictions.validTo),
      ),
    );
  const inBatch = new Set(placeIds);
  const missingFromSource = known
    .filter((r) => !inBatch.has(r.jurisdictionId))
    .map((r) => r.slugPath ?? r.jurisdictionId);

  return { counts, missingFromSource, unresolved };
}

/** The pack's current hierarchy, checked against its level declarations. */
/**
 * A moved place's page: its new path becomes the canonical one, written as the path trigger writes
 * a new place's (the pack's root segment with hyphens; migration 0026), and its old one stays,
 * answering with a redirect. Paths are never deleted and never point at another place.
 */
async function moveCanonicalPath(tx: Tx, jurisdictionId: string, slugPath: string) {
  const root = slugPath.split("/")[0]!;
  const canonicalPath = hyphenated(root) + slugPath.slice(root.length);
  await tx
    .update(placePaths)
    .set({ canonical: false })
    .where(and(eq(placePaths.jurisdictionId, jurisdictionId), eq(placePaths.canonical, true)));
  await tx.insert(placePaths).values({ path: canonicalPath, jurisdictionId, canonical: true });
  if (canonicalPath !== slugPath) {
    await tx
      .insert(placePaths)
      .values({ path: slugPath, jurisdictionId, canonical: false })
      .onConflictDoNothing();
  }
}

async function packInvariants(tx: Tx, pack: CountryPack): Promise<string[]> {
  const places = await tx
    .select({
      id: jurisdictions.id,
      levelKey: jurisdictions.levelKey,
      slugPath: jurisdictions.slugPath,
    })
    .from(jurisdictions)
    .where(and(eq(jurisdictions.countryPack, pack.key), isNull(jurisdictions.validTo)));
  const ids = places.map((p) => p.id);
  const edges =
    ids.length === 0
      ? []
      : await tx
          .select({ childId: jurisdictionRelations.fromId, parentId: jurisdictionRelations.toId })
          .from(jurisdictionRelations)
          .where(
            and(
              inArray(jurisdictionRelations.fromId, ids),
              eq(jurisdictionRelations.relation, "part_of"),
              isNull(jurisdictionRelations.validTo),
              isNull(jurisdictionRelations.supersededAt),
            ),
          );
  return hierarchyProblems(
    pack,
    places.map((p) => ({ id: p.id, levelKey: p.levelKey, label: p.slugPath ?? p.id })),
    edges,
  );
}

/**
 * Instruments: the source's whole list, like postcodes. What it no longer
 * states, or states differently (a moved page, a new deadline), is superseded.
 */
async function applyInstruments(
  tx: Tx,
  source: Source,
  batch: ImportBatch,
  sourceId: string,
  idOf: (ref: ExternalRef, where: string) => string,
  counts: ChangeCounts,
  now: Date,
): Promise<void> {
  const current = await tx
    .select({
      id: instruments.id,
      jurisdictionId: instruments.jurisdictionId,
      kind: instruments.kind,
      officialUrl: instruments.officialUrl,
      requirements: instruments.requirements,
      validFrom: instruments.validFrom,
      validTo: instruments.validTo,
    })
    .from(instruments)
    .innerJoin(sources, eq(sources.id, instruments.sourceId))
    .where(and(eq(sources.sourceKey, source.key), isNull(instruments.supersededAt)));
  const keyOf = (r: { jurisdictionId: string; kind: string; validFrom: string | null }) =>
    canonical([r.jurisdictionId, r.kind, r.validFrom]);
  const wanted = new Map(
    batch.instruments.map((i) => {
      const row = {
        jurisdictionId: idOf(i.place, `instrument ${i.kind}`),
        kind: i.kind,
        eligibility: {},
        requirements: i.requirements,
        officialUrl: i.officialUrl,
        validFrom: i.validFrom,
        validTo: i.validTo,
      };
      return [keyOf(row), row] as const;
    }),
  );
  for (const have of current) {
    const want = wanted.get(keyOf(have));
    if (
      want !== undefined &&
      want.officialUrl === have.officialUrl &&
      want.validTo === have.validTo &&
      canonical(want.requirements) === canonical(have.requirements)
    ) {
      wanted.delete(keyOf(have));
      continue;
    }
    await tx.update(instruments).set({ supersededAt: now }).where(eq(instruments.id, have.id));
    counts.instrumentsSuperseded += 1;
  }
  if (wanted.size > 0) {
    for (const rows of batches([...wanted.values()].map((r) => ({ ...r, sourceId })))) {
      await tx.insert(instruments).values(rows);
    }
    counts.instrumentsInserted += wanted.size;
  }
}

/**
 * Areas: every area the source draws, each administered by its place. What
 * the source no longer states (a merged commune, a new edition of the file)
 * is superseded, the area and its assertion together.
 */
async function applyAreas(
  tx: Tx,
  source: Source,
  batch: ImportBatch,
  sourceId: string,
  geometrySha: string | null,
  idOf: (ref: ExternalRef, where: string) => string,
  counts: ChangeCounts,
  now: Date,
): Promise<void> {
  const current = await tx
    .select({
      areaId: areas.id,
      assertionId: areaAssertions.id,
      geometryRef: areas.geometryRef,
      jurisdictionId: areaAssertions.jurisdictionId,
      validFrom: areas.validFrom,
      validTo: areas.validTo,
    })
    .from(areas)
    .innerJoin(sources, eq(sources.id, areas.sourceId))
    .innerJoin(areaAssertions, eq(areaAssertions.areaId, areas.id))
    .where(
      and(
        eq(sources.sourceKey, source.key),
        isNull(areas.supersededAt),
        isNull(areaAssertions.supersededAt),
      ),
    );
  const areaKey = (r: {
    geometryRef: string;
    jurisdictionId: string;
    validFrom: string | null;
    validTo: string | null;
  }) => canonical([r.geometryRef, r.jurisdictionId, r.validFrom, r.validTo]);
  const geometry = batch.geometry;
  const wanted = new Map(
    geometry && geometrySha
      ? batch.areas.map((a) => {
          const row = {
            geometryRef: makeGeometryRef({
              sourceId: source.key,
              datasetVersion: geometry.datasetVersion,
              resourceId: geometrySha,
              featureId: a.feature,
            }),
            jurisdictionId: idOf(a.place, `area ${a.feature}`),
            validFrom: a.validFrom,
            validTo: a.validTo,
          };
          return [areaKey(row), row] as const;
        })
      : [],
  );
  const gone = current.filter((have) => !wanted.delete(areaKey(have)));
  for (let i = 0; i < gone.length; i += 1000) {
    const chunk = gone.slice(i, i + 1000);
    await tx
      .update(areas)
      .set({ supersededAt: now })
      .where(
        inArray(
          areas.id,
          chunk.map((r) => r.areaId),
        ),
      );
    await tx
      .update(areaAssertions)
      .set({ supersededAt: now })
      .where(
        inArray(
          areaAssertions.id,
          chunk.map((r) => r.assertionId),
        ),
      );
  }
  counts.areasSuperseded += gone.length;
  const rows = [...wanted.values()];
  for (let i = 0; i < rows.length; i += 1000) {
    const chunk = rows.slice(i, i + 1000).map((r) => ({ ...r, areaId: randomUUID() }));
    await tx.insert(areas).values(
      chunk.map((r) => ({
        id: r.areaId,
        geometryRef: r.geometryRef,
        sourceId,
        validFrom: r.validFrom,
        validTo: r.validTo,
      })),
    );
    await tx.insert(areaAssertions).values(
      chunk.map((r) => ({
        jurisdictionId: r.jurisdictionId,
        areaId: r.areaId,
        assertion: "administers" as const,
        sourceId,
        validFrom: r.validFrom,
        validTo: r.validTo,
      })),
    );
  }
  counts.areasInserted += rows.length;
}
