/**
 * The law in numbers: how many acts a place has, how long they are, and what a
 * comparison of places may say about that. Measured from the text held,
 * never typed. One act counts once, in one language, however many it is
 * published in; treaties and agreements between places are counted apart from
 * the place's own law, because no single place wrote them.
 *
 * Length is characters, not words: a German compound is one word where French
 * needs four. A page is the standard page of publishing, 1,800 characters.
 */
import { sql } from "drizzle-orm";
import { LAW_AUTHORITIES, countryOf, type ActKind } from "@/lib/config/law";
import { placesConfig } from "@/lib/config/places";
import type { Database } from "@/lib/db/client";
import { kept } from "@/lib/kept";
import { loadSeriesFor, type PlaceSeries } from "@/lib/statistics/read";
import { levelOf, type PlaceLevel } from "./places";

/** Characters, spaces included, on a standard page. */
export const PAGE_CHARACTERS = 1800;
/** Our own assumption, said on the page: two minutes to read a page of law. */
const MINUTES_PER_PAGE = 2;
const LONGEST_SHOWN = 10;
/** The countries whose law is measured so far, theirs and that of every place within them. */
const MEASURED_COUNTRIES: readonly string[] = ["LI", "CH"];
/** Agreed with others, so not a place's own law. */
const AGREED_KINDS: readonly string[] = ["treaty", "intercantonal_agreement"];
const POPULATION = "population.on_1_january";
const COMMUNE_POPULATION = "population.residents";
/** How far back the change in population looks. */
export const GROWTH_YEARS = 10;

export const pagesOf = (characters: number): number =>
  characters === 0 ? 0 : Math.max(1, Math.round(characters / PAGE_CHARACTERS));
export const readingHours = (characters: number): number =>
  Math.round(((characters / PAGE_CHARACTERS) * MINUTES_PER_PAGE) / 60);

export const measuredAuthorities = (): string[] =>
  LAW_AUTHORITIES.filter((a) => a.place && MEASURED_COUNTRIES.includes(countryOf(a.key) ?? "")).map(
    (a) => a.key,
  );

/** One act as measured. */
export interface MeasuredAct {
  id: string;
  kind: ActKind;
  characters: number;
  /** The year of the act's own number, where the register gives it one. */
  year: number | null;
}

export interface LongAct {
  id: string;
  title: string | null;
  number: string | null;
  characters: number;
}

export interface PlaceNumbers {
  authority: string;
  /** The place's own law: every act but treaties and agreements. */
  acts: number;
  characters: number;
  /** The middle act: half are shorter. */
  medianCharacters: number;
  /** How much of the text the longest tenth of the acts holds, 0 to 1. */
  longestTenthShare: number;
  agreed: { acts: number; characters: number };
  kinds: { kind: ActKind; acts: number; characters: number }[];
  /** Acts by the decade of their number, oldest first; empty where the register gives no year. */
  decades: { decade: number; acts: number }[];
  longest: LongAct[];
}

const total = (acts: readonly MeasuredAct[]) => acts.reduce((n, a) => n + a.characters, 0);

export function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** Pure: one place's numbers from its acts. The longest carry no title yet. */
export function placeNumbers(authority: string, measured: readonly MeasuredAct[]): PlaceNumbers {
  const own = measured.filter((a) => !AGREED_KINDS.includes(a.kind));
  const agreed = measured.filter((a) => AGREED_KINDS.includes(a.kind));
  const byLength = [...own].sort((a, b) => b.characters - a.characters);
  const characters = total(own);
  const decades = new Map<number, number>();
  for (const { year } of own) {
    if (year === null) continue;
    const decade = Math.floor(year / 10) * 10;
    decades.set(decade, (decades.get(decade) ?? 0) + 1);
  }
  return {
    authority,
    acts: own.length,
    characters,
    medianCharacters: median(own.map((a) => a.characters)),
    longestTenthShare: characters
      ? total(byLength.slice(0, Math.ceil(own.length / 10))) / characters
      : 0,
    agreed: { acts: agreed.length, characters: total(agreed) },
    kinds: [...new Set(own.map((a) => a.kind))]
      .map((kind) => {
        const acts = own.filter((a) => a.kind === kind);
        return { kind, acts: acts.length, characters: total(acts) };
      })
      .sort((a, b) => b.characters - a.characters),
    decades: [...decades]
      .map(([decade, acts]) => ({ decade, acts }))
      .sort((a, b) => a.decade - b.decade),
    longest: byLength
      .slice(0, LONGEST_SHOWN)
      .map((a) => ({ id: a.id, title: null, number: null, characters: a.characters })),
  };
}

/** Ranks from 1; equal values share the middle of their ranks. */
function ranks(values: readonly number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  return values.map((v) => (sorted.indexOf(v) + sorted.lastIndexOf(v)) / 2 + 1);
}

export interface Link {
  /** Spearman's rank correlation, -1 to 1. */
  rho: number;
  places: number;
  /** `none` unless chance alone would give a link this strong less than about once in twenty. */
  reading: "none" | "more" | "less";
}

/** Fewer places than this say nothing either way. */
const LINK_PLACES_MIN = 10;

/** Whether two measures go together across places, by rank, so one giant place cannot decide it. */
export function linkBetween(points: readonly { x: number; y: number }[]): Link | null {
  const n = points.length;
  if (n < LINK_PLACES_MIN) return null;
  const rx = ranks(points.map((p) => p.x));
  const ry = ranks(points.map((p) => p.y));
  const mean = (n + 1) / 2;
  let xy = 0;
  let xx = 0;
  let yy = 0;
  for (let i = 0; i < n; i++) {
    const dx = rx[i]! - mean;
    const dy = ry[i]! - mean;
    xy += dx * dy;
    xx += dx * dx;
    yy += dy * dy;
  }
  if (xx === 0 || yy === 0) return null;
  const rho = xy / Math.sqrt(xx * yy);
  // Student's t of a rank correlation; 2.1 is its two-sided 5% bound for about 20 to 30 places.
  const t = Math.abs(rho) === 1 ? Infinity : Math.abs(rho) * Math.sqrt((n - 2) / (1 - rho * rho));
  return { rho, places: n, reading: t < 2.1 ? "none" : rho > 0 ? "more" : "less" };
}

export interface ComparedPlace extends PlaceNumbers {
  level: Exclude<PlaceLevel, "union" | "shared">;
  population: { value: number; year: number } | null;
  /** The change in population over `GROWTH_YEARS`, 0.1 for a tenth more. */
  growth: number | null;
}

/** Pure: the change over `GROWTH_YEARS` up to the series' latest year; null when either year is missing. */
export function growthOf(points: PlaceSeries["points"]): number | null {
  const last = points.at(-1);
  const first = last && points.find((p) => p.year === last.year - GROWTH_YEARS);
  return first && first.value > 0 ? last.value / first.value - 1 : null;
}

async function measure(db: Database, authority: string) {
  const rows = (
    await db.execute(sql`
      WITH held AS (
        SELECT DISTINCT ON (v.act_id) v.id AS version_id, a.id, a.kind, a.jurisdiction_id
        FROM legal_act_versions v
        JOIN legal_acts a ON a.id = v.act_id
        WHERE a.authority = ${authority} AND v.in_force_to IS NULL
          AND (a.in_force OR NOT a.status_stated)
        ORDER BY v.act_id, (v.lang = 'de') DESC, v.in_force_from DESC, v.lang
      )
      SELECT h.id, h.kind, h.jurisdiction_id AS "jurisdictionId",
             left(num.value, 4) AS year,
             (SELECT coalesce(sum(length(p.heading) + length(p.text)), 0)::float8
              FROM legal_provisions p WHERE p.version_id = h.version_id) AS characters
      FROM held h
      LEFT JOIN legal_act_identifiers num
        ON num.act_id = h.id AND num.scheme = 'li_lgbl' AND num.superseded_at IS NULL
    `)
  ).rows as unknown as {
    id: string;
    kind: ActKind;
    jurisdictionId: string | null;
    year: string | null;
    characters: number;
  }[];
  const numbers = placeNumbers(
    authority,
    rows
      .filter((r) => r.characters > 0)
      .map((r) => ({
        id: r.id,
        kind: r.kind,
        characters: Number(r.characters),
        year: r.year && /^\d{4}$/.test(r.year) ? Number(r.year) : null,
      })),
  );
  if (numbers.longest.length > 0) {
    const names = (
      await db.execute(sql`
        SELECT DISTINCT ON (a.id) a.id, n.text AS title, num.value AS number
        FROM legal_acts a
        LEFT JOIN legal_act_names n
          ON n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
        LEFT JOIN legal_act_identifiers num
          ON num.act_id = a.id AND num.scheme = 'systematic_number' AND num.superseded_at IS NULL
        WHERE a.id IN (${sql.join(
          numbers.longest.map((a) => sql`${a.id}`),
          sql`, `,
        )})
        ORDER BY a.id, (n.locale = 'de') DESC
      `)
    ).rows as unknown as { id: string; title: string | null; number: string | null }[];
    for (const act of numbers.longest) {
      const name = names.find((n) => n.id === act.id);
      act.title = name?.title ?? null;
      act.number = name?.number ?? null;
    }
  }
  return { numbers, jurisdictionId: rows.find((r) => r.jurisdictionId)?.jurisdictionId ?? null };
}

type MeasuredPlace = PlaceNumbers & {
  level: ComparedPlace["level"];
  jurisdictionId: string | null;
};

/** Every measured place, one after another so the database is never asked for all at once. */
async function measurePlaces(
  db: Database,
  authorities: readonly string[],
): Promise<MeasuredPlace[]> {
  const out: MeasuredPlace[] = [];
  for (const key of authorities) {
    const level = levelOf(LAW_AUTHORITIES.find((a) => a.key === key)!);
    if (level === "union" || level === "shared") continue;
    const { numbers, jurisdictionId } = await measure(db, key);
    if (numbers.acts > 0) out.push({ ...numbers, level, jurisdictionId });
  }
  return out;
}

type Populations = Map<string, PlaceSeries[]>;
const loadPopulations = (db: Database): Promise<Populations> =>
  loadSeriesFor(db, placesConfig, [POPULATION, COMMUNE_POPULATION], "en");

/** Pure: each place with how many people live there and how that changed. */
export function withPopulation(
  places: readonly MeasuredPlace[],
  series: Populations,
): ComparedPlace[] {
  return places.map(({ jurisdictionId, ...place }) => {
    const pointsOf = (metric: string) =>
      series.get(metric)?.find((s) => s.jurisdictionId === jurisdictionId)?.points ?? [];
    const yearly = pointsOf(POPULATION);
    const latest = yearly.at(-1) ?? pointsOf(COMMUNE_POPULATION).at(-1);
    return {
      ...place,
      population: latest ? { value: latest.value, year: latest.year } : null,
      growth: growthOf(yearly),
    };
  });
}

export const loadLawNumbers = async (
  db: Database,
  authorities: readonly string[] = measuredAuthorities(),
): Promise<ComparedPlace[]> =>
  withPopulation(await measurePlaces(db, authorities), await loadPopulations(db));

/** Measuring reads every article, and the law changes about once a week (kept.ts). */
const MEASURED_FRESH_MS = 12 * 60 * 60_000;
/** Kept apart and for less: figures arrive on their own clock, some minutes after a deploy. */
const POPULATION_FRESH_MS = 10 * 60_000;
let measured: (() => Promise<MeasuredPlace[]>) | null = null;
let populations: (() => Promise<Populations>) | null = null;
export async function lawNumbersNow(db: Database): Promise<ComparedPlace[]> {
  measured ??= kept(() => measurePlaces(db, measuredAuthorities()), MEASURED_FRESH_MS);
  populations ??= kept(() => loadPopulations(db), POPULATION_FRESH_MS);
  const [places, series] = await Promise.all([measured(), populations()]);
  return withPopulation(places, series);
}

/** Measured once after a start, so no reader waits for it. */
const WARM_AFTER_MS = 90_000;
export function warmLawNumbers(): void {
  if (process.env.NODE_ENV !== "production") return;
  setTimeout(() => {
    void import("@/lib/db/client")
      .then(({ db }) => lawNumbersNow(db))
      .catch((error) => console.error("law in numbers: not measured at start", error));
  }, WARM_AFTER_MS).unref();
}

/** The characters of one version of an act. */
export async function versionCharacters(db: Database, versionId: string): Promise<number> {
  const rows = await db.execute(sql`
    SELECT coalesce(sum(length(heading) + length(text)), 0)::float8 AS characters
    FROM legal_provisions WHERE version_id = ${versionId}
  `);
  return Number((rows.rows[0] as { characters: number }).characters);
}
