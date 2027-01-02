/**
 * What the statistics pages read: a metric's series for every place that has
 * one, the records about it (links to the law, events, enforcement), and the
 * law's own events — the days a linked act's versions took effect — so a
 * timeline marks an amendment without anyone entering it twice.
 */
import { sql } from "drizzle-orm";
import { rowsOf } from "@/lib/db/rows";
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { displayName } from "@/lib/places/place-view";
import { COUNTRY_SCHEME } from "@/lib/config/places/identifier-schemes";
import { figureSource } from "./source";
import type { NameType } from "@/lib/places/vocabulary";
import {
  BODY_SCHEMAS,
  reviewStatus,
  type ActRef,
  type AssessmentBody,
  type EventBody,
  type LawLinkBody,
} from "./records";
import type { StatisticRecordKind } from "./vocabulary";

/** One retrieval of figures: who published them, and the page a reader checks them on (`figureSource`). */
export interface FigureOrigin {
  key: string;
  url: string | null;
  retrievedAt: string;
  publisher: string;
  page: string;
}

export interface SeriesPoint {
  /** The calendar year the value describes. */
  year: number;
  value: number;
  /** What the publisher says about the figure; ordinary unless it says otherwise. */
  quality: "normal" | "estimated" | "provisional" | "forecast";
  /** Where this year's value was read, when that is not where the latest one was (`pointSource`). */
  source?: FigureOrigin;
}

export interface PlaceSeries {
  jurisdictionId: string;
  /** ISO 3166-1, or the place's first identifier: what a chart and a URL call it. */
  code: string;
  name: string;
  slugPath: string | null;
  points: SeriesPoint[];
  /**
   * The retrieval the latest value came from, who published it and the page a reader checks it
   * on: a place a country's own office reports is credited to that office. An older value read
   * elsewhere carries its own (`SeriesPoint.source`).
   */
  source: FigureOrigin;
}

export interface CurrentRecord {
  id: string;
  kind: StatisticRecordKind;
  recordKey: string;
  metricKey: string | null;
  jurisdictionId: string | null;
  body: unknown;
  assertedBy: string;
  recordedAt: Date;
}

export interface LinkedAct {
  recordKey: string;
  jurisdictionId: string | null;
  link: LawLinkBody;
  /** Our id of the act, when the law register holds it. */
  actId: string | null;
  title: string | null;
  /** The days a version of the act took effect, oldest first. */
  versions: string[];
}

/** The latest row of each record, where that row asserts it. */
export async function currentRecords(
  db: Database,
  {
    metricKeys,
    kinds,
  }: { metricKeys?: readonly string[]; kinds?: readonly StatisticRecordKind[] } = {},
): Promise<CurrentRecord[]> {
  const result = await db.execute(sql`
    SELECT * FROM (
      SELECT DISTINCT ON (record_key) id, kind, record_key, state, metric_key, jurisdiction_id,
             body, asserted_by, recorded_at
      FROM statistic_records
      ORDER BY record_key, recorded_at DESC, id DESC
    ) latest
    WHERE state = 'asserted'
      ${
        metricKeys
          ? sql`AND metric_key IN (${sql.join(
              metricKeys.map((k) => sql`${k}`),
              sql`, `,
            )})`
          : sql``
      }
      ${
        kinds
          ? sql`AND kind IN (${sql.join(
              kinds.map((k) => sql`${k}`),
              sql`, `,
            )})`
          : sql``
      }
    ORDER BY record_key
  `);
  return rowsOf<{
    id: string;
    kind: StatisticRecordKind;
    record_key: string;
    metric_key: string | null;
    jurisdiction_id: string | null;
    body: unknown;
    asserted_by: string;
    recorded_at: Date | string;
  }>(result).map((r) => ({
    id: r.id,
    kind: r.kind,
    recordKey: r.record_key,
    metricKey: r.metric_key,
    jurisdictionId: r.jurisdiction_id,
    body: BODY_SCHEMAS[r.kind].parse(r.body),
    assertedBy: r.asserted_by,
    recordedAt: new Date(r.recorded_at),
  }));
}

/** A metric's current yearly values, per place, each place named for the reader. */
export async function loadSeries(
  db: Database,
  config: PlacesConfig,
  metricKey: string,
  locale: string,
): Promise<PlaceSeries[]> {
  return (await loadSeriesFor(db, config, [metricKey], locale)).get(metricKey) ?? [];
}

/**
 * Several metrics' series in one query, and their places named in one more set: a page of
 * statistics costs the same queries however many it shows. With `latestOnly`, each place's
 * latest value within the metric's plausible band and nothing older: what an index or a ranking
 * reads, as a chart's screening (sanity.ts) would leave it.
 */
export async function loadSeriesFor(
  db: Database,
  config: PlacesConfig,
  metricKeys: readonly string[],
  locale: string,
  {
    latestOnly = false,
    variant = null,
  }: {
    latestOnly?: boolean;
    /** One variant of the metrics (the proposal a vote result is of); the plain figures without. */
    variant?: string | null;
  } = {},
): Promise<Map<string, PlaceSeries[]>> {
  const ofVariant = variant === null ? sql`f.variant IS NULL` : sql`f.variant = ${variant}`;
  const metrics = new Map(config.metrics.map((m) => [m.key, m]));
  const keys = [...new Set(metricKeys)].filter((k) => metrics.has(k));
  const out = new Map<string, PlaceSeries[]>(keys.map((k) => [k, []]));
  if (keys.length === 0) return out;
  const bands = sql.join(
    keys.map((k) => {
      const band = metrics.get(k)!.plausible;
      return sql`(${k}, ${band?.min ?? null}::numeric, ${band?.max ?? null}::numeric)`;
    }),
    sql`, `,
  );
  const facts = rowsOf<{
    metric_key: string;
    jurisdiction_id: string;
    valid_from: string;
    value: string;
    quality: SeriesPoint["quality"];
    source_key: string;
    url: string | null;
    retrieved_at: Date | string;
  }>(
    await db.execute(
      latestOnly
        ? sql`
          SELECT DISTINCT ON (f.metric_key, f.jurisdiction_id)
                 f.metric_key, f.jurisdiction_id, f.valid_from::text AS valid_from,
                 f.value_numeric::text AS value, f.quality, s.source_key, s.url, s.retrieved_at
          FROM facts f
          JOIN (VALUES ${bands}) AS b(metric_key, lo, hi) ON b.metric_key = f.metric_key
          JOIN sources s ON s.id = f.source_id
          WHERE f.superseded_at IS NULL AND f.value_numeric IS NOT NULL AND ${ofVariant}
            AND (b.lo IS NULL OR f.value_numeric >= b.lo)
            AND (b.hi IS NULL OR f.value_numeric <= b.hi)
          ORDER BY f.metric_key, f.jurisdiction_id, f.valid_from DESC`
        : sql`
          SELECT f.metric_key, f.jurisdiction_id, f.valid_from::text AS valid_from,
                 f.value_numeric::text AS value, f.quality, s.source_key, s.url, s.retrieved_at
          FROM facts f
          JOIN (VALUES ${bands}) AS b(metric_key, lo, hi) ON b.metric_key = f.metric_key
          JOIN sources s ON s.id = f.source_id
          WHERE f.superseded_at IS NULL AND f.value_numeric IS NOT NULL AND ${ofVariant}
          ORDER BY f.metric_key, f.jurisdiction_id, f.valid_from`,
    ),
  );
  if (facts.length === 0) return out;
  const places = await placeLabels(
    db,
    config,
    [...new Set(facts.map((f) => f.jurisdiction_id))],
    locale,
  );
  const byKey = new Map<string, PlaceSeries>();
  // One object per retrieval of a place's series, shared by the years it supplied.
  const origins = new Map<string, FigureOrigin>();
  for (const f of facts) {
    const place = places.get(f.jurisdiction_id)!;
    const metric = metrics.get(f.metric_key)!;
    const id = `${f.metric_key} ${f.jurisdiction_id}`;
    const retrievedAt = new Date(f.retrieved_at).toISOString().slice(0, 10);
    const credit = figureSource(config, metric, f.source_key, place.code, {
      year: Number(f.valid_from.slice(0, 4)),
      variant,
    });
    const originId = `${id} ${f.source_key} ${retrievedAt} ${f.url ?? ""} ${credit.page}`;
    let source = origins.get(originId);
    if (!source) {
      source = {
        key: f.source_key,
        url: f.url,
        retrievedAt,
        ...credit,
      };
      origins.set(originId, source);
    }
    let series = byKey.get(id);
    if (!series) {
      series = { jurisdictionId: f.jurisdiction_id, ...place, points: [], source };
      byKey.set(id, series);
      out.get(f.metric_key)!.push(series);
    }
    series.points.push({
      year: Number(f.valid_from.slice(0, 4)),
      value: Number(f.value),
      quality: f.quality,
      source,
    });
    series.source = source; // ordered by period, so the last is the latest value's
  }
  // A year read where the latest was says nothing of its own.
  for (const series of byKey.values()) {
    for (const p of series.points) if (p.source === series.source) delete p.source;
  }
  for (const list of out.values()) list.sort((a, b) => a.name.localeCompare(b.name, locale));
  return out;
}

/** Names and codes of places, for charts: the place's own name in the reader's language. */
export async function placeLabels(
  db: Database,
  config: PlacesConfig,
  ids: readonly string[],
  locale: string,
): Promise<Map<string, { code: string; name: string; slugPath: string | null }>> {
  const out = new Map<string, { code: string; name: string; slugPath: string | null }>();
  if (ids.length === 0) return out;
  const list = sql.join(
    ids.map((id) => sql`${id}`),
    sql`, `,
  );
  const [places, names, codes] = await Promise.all([
    db.execute(sql`SELECT id, country_pack, slug_path FROM jurisdictions WHERE id IN (${list})`),
    db.execute(sql`
      SELECT jurisdiction_id, locale, script, name, name_type FROM jurisdiction_names
      WHERE jurisdiction_id IN (${list}) AND superseded_at IS NULL AND valid_to IS NULL`),
    db.execute(sql`
      SELECT jurisdiction_id, scheme, value FROM jurisdiction_identifiers
      WHERE jurisdiction_id IN (${list}) AND superseded_at IS NULL
      ORDER BY (scheme = 'iso_3166_1') DESC, scheme`),
  ]);
  const namesOf = new Map<
    string,
    { locale: string; script: string | null; name: string; nameType: NameType }[]
  >();
  for (const n of rowsOf<{
    jurisdiction_id: string;
    locale: string;
    script: string | null;
    name: string;
    name_type: NameType;
  }>(names)) {
    const own = namesOf.get(n.jurisdiction_id) ?? [];
    own.push({ locale: n.locale, script: n.script, name: n.name, nameType: n.name_type });
    namesOf.set(n.jurisdiction_id, own);
  }
  // Ordered with the country code first: a place's first identifier is its code.
  const codesOf = new Map<string, { scheme: string; value: string }[]>();
  for (const c of rowsOf<{ jurisdiction_id: string; scheme: string; value: string }>(codes)) {
    const own = codesOf.get(c.jurisdiction_id) ?? [];
    own.push({ scheme: c.scheme, value: c.value });
    codesOf.set(c.jurisdiction_id, own);
  }
  const regions = regionNames(locale);
  for (const p of rowsOf<{ id: string; country_pack: string | null; slug_path: string | null }>(
    places,
  )) {
    const pack = config.packs.find((k) => k.key === p.country_pack);
    const own = codesOf.get(p.id) ?? [];
    const code = own[0]?.value ?? p.id.slice(0, 8);
    // A country is named as the reader's language names it ("Switzerland",
    // not "Schweiz"); any other place by its own name.
    const country = own.find((c) => c.scheme === COUNTRY_SCHEME);
    const countryName = country ? regions(country.value) : null;
    out.set(p.id, {
      code,
      name:
        countryName ??
        (displayName((namesOf.get(p.id) ?? []) as never, locale, pack?.defaultLocales ?? []) ||
          code),
      slugPath: p.slug_path,
    });
  }
  return out;
}

/**
 * The acts a metric's records link to, resolved in the law register by their
 * identifiers, with the days their versions took effect. An act the register
 * does not hold yet is still listed, with its publisher's page from the
 * record's evidence, so the link is never a dead end.
 */
export async function linkedActs(
  db: Database,
  records: readonly CurrentRecord[],
  locale: string,
): Promise<LinkedAct[]> {
  const links = records.filter((r) => r.kind === "law_link");
  const out: LinkedAct[] = [];
  for (const record of links) {
    const link = record.body as LawLinkBody;
    const actId = await findAct(db, link.act);
    let title: string | null = null;
    let versions: string[] = [];
    if (actId) {
      const [names, dates] = await Promise.all([
        db.execute(sql`
          SELECT locale, text FROM legal_act_names
          WHERE act_id = ${actId} AND kind = 'title' AND superseded_at IS NULL`),
        db.execute(sql`
          SELECT DISTINCT in_force_from::text AS day FROM legal_act_versions
          WHERE act_id = ${actId} AND date_basis = 'publisher' ORDER BY day`),
      ]);
      const titles = rowsOf<{ locale: string; text: string }>(names);
      title =
        (
          titles.find((t) => t.locale === locale) ??
          titles.find((t) => t.locale === "en") ??
          titles[0]
        )?.text ?? null;
      versions = rowsOf<{ day: string }>(dates).map((d) => d.day);
    }
    out.push({
      recordKey: record.recordKey,
      jurisdictionId: record.jurisdictionId,
      link,
      actId,
      title,
      versions,
    });
  }
  return out;
}

/** Solon's id of the act a reference names, when the register holds it. */
export async function findAct(db: Database, act: ActRef): Promise<string | null> {
  const rows = rowsOf<{ id: string }>(
    await db.execute(sql`
      SELECT a.id FROM legal_acts a
      JOIN legal_act_identifiers i ON i.act_id = a.id AND i.superseded_at IS NULL
      WHERE a.authority = ${act.authority} AND i.scheme = ${act.scheme} AND i.value = ${act.value}
      ORDER BY a.in_force DESC LIMIT 1`),
  );
  return rows[0]?.id ?? null;
}

/** A country's name in the reader's language, from one formatter for the whole list. */
function regionNames(locale: string): (code: string) => string | null {
  let display: Intl.DisplayNames | null = null;
  try {
    display = new Intl.DisplayNames([locale], { type: "region", fallback: "none" });
  } catch {
    display = null;
  }
  return (code) => {
    try {
      return display?.of(code) ?? null;
    } catch {
      return null;
    }
  };
}

export interface EventRow {
  recordKey: string;
  jurisdictionId: string;
  body: EventBody;
  placeCode: string;
  placeName: string;
}

/** Which events to read. Every part narrows; none means all of them. */
export interface EventQuery {
  /** The place as its record names it (an ISO code). */
  place?: string;
  kind?: string;
  /** Only events that chart this statistic. */
  series?: string;
  slug?: string;
  /** Decided in these years, both included. */
  fromYear?: number;
  toYear?: number;
  limit?: number;
  offset?: number;
}

/** The latest row of each event record that asserts it and matches the query. */
function eventRows(query: EventQuery) {
  const { place, kind, series, slug, fromYear, toYear } = query;
  return sql`
    FROM (
      SELECT DISTINCT ON (record_key) record_key, state, jurisdiction_id, body
      FROM statistic_records
      WHERE kind = 'event'
      ORDER BY record_key, recorded_at DESC, id DESC
    ) latest
    WHERE state = 'asserted' AND jurisdiction_id IS NOT NULL
      ${place ? sql`AND body->'place'->>'value' = ${place}` : sql``}
      ${kind ? sql`AND body->>'category' = ${kind}` : sql``}
      ${series ? sql`AND body->'series' ? ${series}` : sql``}
      ${slug ? sql`AND body->>'slug' = ${slug}` : sql``}
      ${fromYear ? sql`AND body->>'on' >= ${`${fromYear}-01-01`}` : sql``}
      ${toYear ? sql`AND body->>'on' <= ${`${toYear}-12-31`}` : sql``}`;
}

/**
 * The events currently asserted that match a query, each with its place named
 * for the reader, newest decision first. The database narrows and pages them:
 * there is one for every federal vote since 1848, so no page reads them all.
 */
export async function loadEvents(
  db: Database,
  config: PlacesConfig,
  locale: string,
  query: EventQuery = {},
): Promise<EventRow[]> {
  const result = await db.execute(sql`
    SELECT record_key, jurisdiction_id, body ${eventRows(query)}
    ORDER BY body->>'on' DESC, record_key DESC
    ${query.limit === undefined ? sql`` : sql`LIMIT ${query.limit}`}
    ${query.offset ? sql`OFFSET ${query.offset}` : sql``}`);
  const records = rowsOf<{ record_key: string; jurisdiction_id: string; body: unknown }>(result);
  const ids = [...new Set(records.map((r) => r.jurisdiction_id))];
  if (ids.length === 0) return [];
  const labels = await placeLabels(db, config, ids, locale);
  return records
    .filter((r) => labels.has(r.jurisdiction_id))
    .map((r) => {
      const label = labels.get(r.jurisdiction_id)!;
      return {
        recordKey: r.record_key,
        jurisdictionId: r.jurisdiction_id,
        body: BODY_SCHEMAS.event.parse(r.body),
        placeCode: label.code,
        placeName: label.name,
      };
    });
}

/** How many events match a query, whatever its page. */
export async function countEvents(db: Database, query: EventQuery = {}): Promise<number> {
  const result = await db.execute(sql`SELECT count(*)::int AS n ${eventRows(query)}`);
  return rowsOf<{ n: number }>(result)[0]?.n ?? 0;
}

/** What the events can be narrowed by: the places that have one, and the years they span. */
export async function eventFacets(
  db: Database,
  config: PlacesConfig,
  locale: string,
): Promise<{
  places: { code: string; name: string }[];
  years: { from: number; to: number } | null;
}> {
  const result = await db.execute(sql`
    SELECT jurisdiction_id, min(body->>'on') AS first, max(body->>'on') AS last
    ${eventRows({})}
    GROUP BY jurisdiction_id`);
  const rows = rowsOf<{ jurisdiction_id: string; first: string; last: string }>(result);
  if (rows.length === 0) return { places: [], years: null };
  const labels = await placeLabels(
    db,
    config,
    rows.map((r) => r.jurisdiction_id),
    locale,
  );
  const places = [...labels.values()]
    .map((l) => ({ code: l.code, name: l.name }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  const years = {
    from: Math.min(...rows.map((r) => Number(r.first.slice(0, 4)))),
    to: Math.max(...rows.map((r) => Number(r.last.slice(0, 4)))),
  };
  return { places, years };
}

/** The law register's act for a reference, with its title and the days its versions took effect. */
export async function actFor(
  db: Database,
  act: ActRef | undefined,
  locale: string,
): Promise<{ actId: string | null; title: string | null; versions: string[] } | null> {
  if (!act) return null;
  const actId = await findAct(db, act);
  if (!actId) return { actId: null, title: null, versions: [] };
  const [names, dates] = await Promise.all([
    db.execute(sql`
      SELECT locale, text FROM legal_act_names
      WHERE act_id = ${actId} AND kind = 'title' AND superseded_at IS NULL`),
    db.execute(sql`
      SELECT DISTINCT in_force_from::text AS day FROM legal_act_versions
      WHERE act_id = ${actId} AND date_basis = 'publisher' ORDER BY day`),
  ]);
  const titles = rowsOf<{ locale: string; text: string }>(names);
  const title =
    (titles.find((t) => t.locale === locale) ?? titles.find((t) => t.locale === "en") ?? titles[0])
      ?.text ?? null;
  return { actId, title, versions: rowsOf<{ day: string }>(dates).map((d) => d.day) };
}

export interface AssessmentRow {
  recordKey: string;
  jurisdictionId: string;
  placeCode: string;
  placeName: string;
  body: AssessmentBody;
  status: "settled" | "awaiting_review";
  /** Where each provision can be read in Solon's law register, when it holds the act. */
  provisions: { label: string; actId: string | null; provision: string | null }[];
}

/** The codings currently asserted for the given rubrics, each with its place named and where its articles can be read. */
export async function loadAssessments(
  db: Database,
  config: PlacesConfig,
  rubricKeys: readonly string[],
  locale: string,
): Promise<AssessmentRow[]> {
  const records = (await currentRecords(db, { kinds: ["assessment"] })).filter((r) =>
    rubricKeys.includes((r.body as AssessmentBody).rubric),
  );
  const ids = [...new Set(records.flatMap((r) => (r.jurisdictionId ? [r.jurisdictionId] : [])))];
  if (ids.length === 0) return [];
  const labels = await placeLabels(db, config, ids, locale);
  const rows: AssessmentRow[] = [];
  for (const r of records) {
    const label = r.jurisdictionId ? labels.get(r.jurisdictionId) : undefined;
    if (!r.jurisdictionId || !label) continue;
    const body = r.body as AssessmentBody;
    const provisions = [];
    for (const p of body.provisions) {
      provisions.push({
        label: p.label,
        actId: await findAct(db, p.act),
        provision: p.provision,
      });
    }
    rows.push({
      recordKey: r.recordKey,
      jurisdictionId: r.jurisdictionId,
      placeCode: label.code,
      placeName: label.name,
      body,
      status: reviewStatus(body),
      provisions,
    });
  }
  return rows.sort((a, b) => a.placeName.localeCompare(b.placeName, locale));
}
