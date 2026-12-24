/**
 * Everything the page of one statistic shows, read once, so the live page
 * and a saved view render from the same loader.
 */
import { searchesFor } from "@/lib/config/statistics/searches";
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { numericOf } from "@/lib/config/statistics/world";
import {
  byCode,
  findStatistic,
  latestPoint,
  metricPath,
  pickPlaces,
  eventsForSeries,
  pickYears,
  withinYears,
} from "./present";
import { currentRecords, linkedActs, loadEvents, loadSeries, placeLabels } from "./read";
import type { EnforcementBody } from "./records";
import { checkSeries, screenMetric, type SanityFinding } from "./sanity";
import type { ViewSpec } from "./views";

export interface MetricPageQuery {
  /** Place codes; empty: every place with a series. */
  places: string[];
  from?: string;
  to?: string;
}

/** `p=CH&p=EE` or `places=CH,EE`, as codes. */
export function placesFromQuery(q: Record<string, string | string[] | undefined>): string[] {
  const raw = [q.p, q.places].flatMap((v) => (Array.isArray(v) ? v : v ? [v] : []));
  return [
    ...new Set(
      raw
        .flatMap((v) => v.split(","))
        .map((c) => c.trim())
        .filter((c) => /^[A-Za-z0-9_-]{1,40}$/.test(c)),
    ),
  ];
}

export async function loadMetricPage(
  db: Database,
  config: PlacesConfig,
  metricKey: string,
  locale: string,
  query: MetricPageQuery,
) {
  const metric = findStatistic(config, metricKey);
  if (!metric) return null;
  // A figure that cannot be real never reaches a chart; the page says what was left out.
  // What the checks find is listed by place code, so the facts an explanation cites are numbered
  // the same in every language (brief.ts); the places themselves are listed by name.
  const screened = screenMetric(metric, byCode(await loadSeries(db, config, metric.key, locale)));
  const all = [...screened.series].sort((a, b) => a.name.localeCompare(b.name, locale));
  const shown = pickPlaces(all, query.places.join(","));
  const years = pickYears(shown, query.from, query.to);
  const shownIds = new Set(shown.map((s) => s.jurisdictionId));
  const records = (
    await currentRecords(db, { metricKeys: [metric.key], kinds: ["law_link", "enforcement"] })
  ).filter((r) => r.jurisdictionId === null || shownIds.has(r.jurisdictionId));
  const acts = await linkedActs(db, records, locale);
  const ids = [...new Set(records.flatMap((r) => (r.jurisdictionId ? [r.jurisdictionId] : [])))];
  const labels = ids.length > 0 ? await placeLabels(db, config, ids, locale) : new Map();
  const placeNames = new Map<string, string>([...labels].map(([id, l]) => [id, l.name]));
  // An event is charted by every statistic it names, wherever its record is filed.
  const everyEvent = (await loadEvents(db, config, locale, { series: metric.key })).filter((e) =>
    shownIds.has(e.jurisdictionId),
  );
  // Every federal vote on a policy area charts its measures: the page shows a few and links the rest.
  const events = eventsForSeries(everyEvent, years);
  const enforcement = records
    .filter((r) => r.kind === "enforcement")
    .map((r) => ({
      body: r.body as EnforcementBody,
      placeName: placeNames.get(r.jurisdictionId ?? "") ?? "",
    }));
  const spec: ViewSpec = {
    version: 1,
    metric: metric.key,
    places: query.places.length > 0 ? shown.map((s) => s.code) : [],
    from: query.from ? years.from : null,
    to: query.to ? years.to : null,
    axis: null,
  };
  // The latest value of every place with a series in the years asked for, whichever places the
  // chart shows: a map that left a place out because it was unticked would misreport.
  const mapValues = withinYears(all, spec).flatMap((s) => {
    const numeric = numericOf(s.code);
    const p = latestPoint(s);
    if (!numeric || !p) return [];
    return [
      {
        feature: `countries:${numeric}`,
        name: s.name,
        value: p.value,
        year: p.year,
        href: `${metricPath(metric.key)}?p=${s.code}`,
      },
    ];
  });
  const sanity: SanityFinding[] = [
    ...screened.findings.filter((f) => f.places.some((n) => shown.some((s) => s.name === n))),
    ...checkSeries(byCode(shown), {
      fixedByLaw: metric.statistic?.fixedByLaw === true,
      ranked: all.filter((s) => s.points.length > 0).length,
    }),
  ];
  // A place asked for with no figures: where Solon looked for one (config/statistics/searches.ts).
  const searches = searchesFor(metric.key, query.places).filter(
    (r) => !all.some((s) => s.code.toUpperCase() === r.place && s.points.length > 0),
  );
  return {
    metric,
    /** The place codes the query asked for, found or not. */
    asked: query.places,
    all,
    shown,
    searches,
    years,
    acts,
    events,
    /** How many events chart this series for the places shown, listed here or not. */
    eventsTotal: everyEvent.length,
    enforcement,
    placeNames,
    spec,
    mapValues,
    sanity,
  };
}

/** The query that reopens a spec on the live page. */
export function specQuery(spec: ViewSpec): string {
  const params = new URLSearchParams();
  for (const code of spec.places) params.append("p", code);
  if (spec.from !== null) params.set("from", String(spec.from));
  if (spec.to !== null) params.set("to", String(spec.to));
  const s = params.toString();
  return s ? `?${s}` : "";
}
