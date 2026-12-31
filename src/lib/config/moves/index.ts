/**
 * The sources of moves (lib/moves): who published them, under what terms, the
 * day they were read and what their figures leave out. Another country is an
 * entry here, its data file and its loader; no page names a place.
 */
import usStates from "../../../../data/moves/us-states.json";
import { LICENCES } from "@/lib/config/places/licences";
import { movesOfPlace, type PackedMoves, type PlaceMoves } from "@/lib/moves/record";

export interface MoveSource {
  key: string;
  publisher: string;
  title: string;
  url: string;
  read: string;
  licence: string;
  currency: string;
  /** Years from the one an income was earned in to the one it is shown under. */
  incomeLag: number;
  /** What the figures leave out, as messages under Moves.limit. */
  limits: readonly ("filers" | "address" | "abroad" | "people" | "hidden" | "income")[];
  /** Years from which the figures are counted differently (messages Moves.break). */
  breaks: readonly { year: number; key: "allYear" | "matching" }[];
  /** The same limits in one breath, for the assistant. */
  brief: string;
  data: PackedMoves;
}

export const MOVE_SOURCES: readonly MoveSource[] = [
  {
    key: "irs-soi-states",
    publisher: "IRS Statistics of Income",
    title: "SOI Tax Stats: Migration Data",
    url: "https://www.irs.gov/statistics/soi-tax-stats-migration-data",
    read: "2026-12-31",
    licence: "LicenseRef-us-federal-work",
    currency: "USD",
    incomeLag: 1,
    limits: ["filers", "address", "abroad", "people", "hidden", "income"],
    breaks: [
      { year: 2012, key: "allYear" },
      { year: 2023, key: "matching" },
    ],
    brief:
      "Counted from federal income tax returns, so people who file none are missing. A year is the second of two filing years whose addresses are compared. Only moves between the 50 states and the District of Columbia. Very small flows are withheld. Counting changed from 2012 and from 2023 (about 5% more returns), so those years do not compare directly with earlier ones. The figures say nothing about why anyone moved.",
    data: usStates as unknown as PackedMoves,
  },
];

for (const source of MOVE_SOURCES) {
  if (!LICENCES.some((l) => l.spdx === source.licence))
    throw new Error(`moves: source "${source.key}" has a licence the policy does not list`);
}

/** A place's moves and whose they are; null where no source covers it. */
export function movesAt(path: string): { source: MoveSource; moves: PlaceMoves } | null {
  for (const source of MOVE_SOURCES) {
    const moves = movesOfPlace(source.data, path);
    if (moves) return { source, moves };
  }
  return null;
}
