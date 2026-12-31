/**
 * Who moves where. One move is so many of something (people, households, their
 * income; later firms or capital) from one place to another in one year, as one
 * source counted it. Another country or another kind of thing is data and a
 * loader that yields these; no page names a place.
 *
 * A source's moves are kept packed, one row per pair of places.
 */
export const MEASURES = ["households", "people", "income"] as const;
export type Measure = (typeof MEASURES)[number];

export interface Move {
  what: Measure;
  /** A place's path, as the places have it. */
  from: string;
  to: string;
  year: number;
  value: number;
  /** The key of the source (config/moves). */
  source: string;
}

export interface PackedMoves {
  source: string;
  years: number[];
  /** [path, name]; a pair names them by position. */
  places: [string, string][];
  /** [from, to, households, people, income], each a value per year or null. */
  pairs: [number, number, ...(number | null)[][]][];
}

export function pack(
  source: string,
  moves: readonly Move[],
  names: ReadonlyMap<string, string>,
): PackedMoves {
  const years = [...new Set(moves.map((m) => m.year))].sort((a, b) => a - b);
  const ids = [...new Set(moves.flatMap((m) => [m.from, m.to]))].sort();
  const place = new Map(ids.map((id, i) => [id, i]));
  const year = new Map(years.map((y, i) => [y, i]));
  const pairs = new Map<string, PackedMoves["pairs"][number]>();
  for (const move of moves) {
    const key = `${move.from}>${move.to}`;
    let pair = pairs.get(key);
    if (!pair) {
      pair = [
        place.get(move.from)!,
        place.get(move.to)!,
        ...MEASURES.map(() => years.map((): number | null => null)),
      ];
      pairs.set(key, pair);
    }
    (pair[2 + MEASURES.indexOf(move.what)] as (number | null)[])[year.get(move.year)!] = move.value;
  }
  return {
    source,
    years,
    places: ids.map((id) => [id, names.get(id) ?? id]),
    pairs: [...pairs.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  };
}

/** Null where the source states none. */
export type Counts = Record<Measure, number | null>;
export interface Flow {
  in: Counts;
  out: Counts;
}
export interface Partner extends Flow {
  id: string;
  name: string;
}
export interface PlaceMoves {
  source: string;
  name: string;
  /** What came and what went each year, over all the other places. */
  years: (Flow & { year: number })[];
  /** The same for each other place in one year. */
  partners: (year: number) => Partner[];
}

const none = (): Counts => ({ households: null, people: null, income: null });
const add = (a: number | null, b: number | null) => (b === null ? a : (a ?? 0) + b);

/** In minus out; null unless both are stated. */
export const net = (flow: Flow, what: Measure): number | null => {
  const [came, went] = [flow.in[what], flow.out[what]];
  return came === null || went === null ? null : came - went;
};

/** One place's side of a source's moves; null where the source does not cover the place. */
export function movesOfPlace(packed: PackedMoves, path: string): PlaceMoves | null {
  const self = packed.places.findIndex(([id]) => id === path);
  if (self < 0) return null;
  const mine = packed.pairs.filter(([from, to]) => from === self || to === self);
  const partners = (year: number): Partner[] => {
    const y = packed.years.indexOf(year);
    const found = new Map<number, Partner>();
    for (const [from, to, ...values] of mine) {
      const other = from === self ? to : from;
      const [id, name] = packed.places[other]!;
      const partner = found.get(other) ?? { id, name, in: none(), out: none() };
      found.set(other, partner);
      const side = to === self ? partner.in : partner.out;
      MEASURES.forEach((what, i) => (side[what] = values[i]?.[y] ?? null));
    }
    return [...found.values()];
  };
  const years = packed.years.map((year) => {
    const total = { year, in: none(), out: none() };
    for (const partner of partners(year))
      for (const what of MEASURES) {
        total.in[what] = add(total.in[what], partner.in[what]);
        total.out[what] = add(total.out[what], partner.out[what]);
      }
    return total;
  });
  return { source: packed.source, name: packed.places[self]![1], years, partners };
}

/** The other places most came from, or most went to, by people. */
export const largest = (
  partners: readonly Partner[],
  side: "in" | "out",
  count = partners.length,
) =>
  partners
    .filter((p) => p[side].people !== null)
    .sort((a, b) => b[side].people! - a[side].people!)
    .slice(0, count);
