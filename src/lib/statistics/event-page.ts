/**
 * Everything the page of one law event shows: the event, the numbers around
 * it for its place and its peers, the act in Solon's law register where it is
 * held, and the events beside it.
 */
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import {
  byCode,
  compareAround,
  findStatistic,
  nearestPlaces,
  windowAround,
  type ComparisonRow,
} from "./present";
import { screenMetric, type SanityFinding } from "./sanity";
import {
  actFor,
  loadEvents,
  loadSeriesFor,
  type EventQuery,
  type EventRow,
  type PlaceSeries,
} from "./read";
import type { Metric } from "@/lib/config/places/schema";

export interface EventChart {
  metric: Metric;
  series: PlaceSeries[];
  comparison: ComparisonRow[];
  /** The places drawn beside the event's own: those whose figure was closest to its before the change. */
  peers: string[];
  window: { from: number; to: number };
  /** What the checks held back or doubt of the figures drawn. */
  sanity: SanityFinding[];
}

/** The year a chart pivots on: the first year the change applies, else the year of the decision. */
export const pivotYear = (body: { on: string; effective?: string }): number =>
  Number((body.effective ?? body.on).slice(0, 4));

export async function loadEventPage(
  db: Database,
  config: PlacesConfig,
  slug: string,
  locale: string,
) {
  const [event] = await loadEvents(db, config, locale, { slug, limit: 1 });
  if (!event) return null;
  const pivot = pivotYear(event.body);
  const charts: EventChart[] = [];
  const loaded = await loadSeriesFor(db, config, event.body.series, locale);
  for (const key of event.body.series) {
    const metric = findStatistic(config, key);
    if (!metric) continue;
    const screened = screenMetric(metric, byCode(loaded.get(key) ?? []));
    const series = [...screened.series].sort((a, b) => a.name.localeCompare(b.name, locale));
    const own = series.find((s) => s.code === event.placeCode);
    const window = windowAround(series, pivot);
    // A vote of 1891 has no figure near it in a series that begins in 1995: nothing to chart.
    if (!own?.points.some((p) => p.year >= window.from && p.year <= window.to)) continue;
    const comparison = compareAround(series, event.placeCode, pivot);
    const peers = nearestPlaces(comparison);
    const drawn = new Set(
      series.filter((s) => s === own || peers.includes(s.code)).map((s) => s.name),
    );
    charts.push({
      metric,
      series,
      comparison,
      peers,
      window,
      sanity: screened.findings.filter(
        (f) =>
          f.places.some((n) => drawn.has(n)) &&
          f.years.some((y) => y >= window.from && y <= window.to),
      ),
    });
  }
  const act = await actFor(db, event.body.act, locale);
  const related = nearestEvents(event, await loadNeighbours(db, config, event, locale));
  return { event, charts, act, related, pivot };
}

/** How many events the page beside an event names. */
const RELATED = 6;
/** Years either side of an event that has no statistic, within which its place's events are its neighbours. */
const NEIGHBOUR_YEARS = 2;

/**
 * The events an event's page may name beside it: those that chart its first
 * statistic, in any place; for an event with no statistic, its own place's
 * events of the years around it.
 */
function loadNeighbours(
  db: Database,
  config: PlacesConfig,
  event: EventRow,
  locale: string,
): Promise<EventRow[]> {
  const series = event.body.series[0];
  if (series) return loadEvents(db, config, locale, { series });
  const year = Number(event.body.on.slice(0, 4));
  return loadEvents(db, config, locale, {
    place: event.body.place.value,
    fromYear: year - NEIGHBOUR_YEARS,
    toYear: year + NEIGHBOUR_YEARS,
  });
}

/** The few events decided nearest in time to one, newest first, without the event itself. */
export function nearestEvents(event: EventRow, others: readonly EventRow[]): EventRow[] {
  const at = Date.parse(event.body.on);
  const distance = (e: EventRow) => Math.abs(Date.parse(e.body.on) - at);
  return others
    .filter((e) => e.recordKey !== event.recordKey)
    .sort((a, b) => distance(a) - distance(b) || a.recordKey.localeCompare(b.recordKey))
    .slice(0, RELATED)
    .sort((a, b) => b.body.on.localeCompare(a.body.on));
}

/** The rows of one page of /statistics/events. */
export const EVENTS_PER_PAGE = 50;

/** What /statistics/events is narrowed by, as its address carries it. */
export interface EventsFilter {
  place: string;
  kind: string;
  series: string;
  /** A decade's first year, or empty for every year. */
  decade: string;
  page: number;
}

/** The address's parameters as a filter: anything unreadable narrows nothing. */
export function parseEventsFilter(params: {
  place?: string;
  kind?: string;
  series?: string;
  decade?: string;
  page?: string;
}): EventsFilter {
  const page = Number(params.page);
  return {
    place: params.place ?? "",
    kind: params.kind ?? "",
    series: params.series ?? "",
    decade: /^\d{3}0$/.test(params.decade ?? "") ? params.decade! : "",
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** The filter as the database query that reads one page of it. */
export function eventsQuery(filter: EventsFilter): EventQuery {
  const decade = filter.decade ? Number(filter.decade) : null;
  return {
    ...(filter.place ? { place: filter.place } : {}),
    ...(filter.kind ? { kind: filter.kind } : {}),
    ...(filter.series ? { series: filter.series } : {}),
    ...(decade === null ? {} : { fromYear: decade, toYear: decade + 9 }),
    limit: EVENTS_PER_PAGE,
    offset: (filter.page - 1) * EVENTS_PER_PAGE,
  };
}

/** The decades a span of years touches, newest first. */
export function decadesOf(years: { from: number; to: number } | null): number[] {
  if (!years) return [];
  const out: number[] = [];
  for (let d = Math.floor(years.to / 10) * 10; d >= Math.floor(years.from / 10) * 10; d -= 10) {
    out.push(d);
  }
  return out;
}

/** The address of a page of the list under the same filter. */
export function eventsHref(filter: EventsFilter, page: number): string {
  const q = new URLSearchParams();
  for (const key of ["place", "kind", "series", "decade"] as const) {
    if (filter[key]) q.set(key, filter[key]);
  }
  if (page > 1) q.set("page", String(page));
  const text = q.toString();
  return text ? `/statistics/events?${text}` : "/statistics/events";
}
