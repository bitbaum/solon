/**
 * A place beside its peers: for each year, the median of the places in its
 * World Bank group (its region, its income level) that have a figure that
 * year. A median, not an average, so one outlier does not move the line; a
 * year with fewer than three figures is left out rather than drawn from one
 * or two places.
 */
import type { Metric } from "@/lib/config/places/schema";
import { groupOf, membersOf, type GroupKind } from "@/lib/config/world/groups";
import { chartValue } from "./present";
import type { PlaceSeries } from "./read";

export const GROUP_MIN = 3;

export interface GroupLine {
  kind: GroupKind;
  /** The Bank's id: `ECS`, `HIC`. */
  id: string;
  /** The places in the group with a figure on this statistic. */
  members: string[];
  points: { year: number; value: number; count: number }[];
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
};

/** The median line of `code`'s group of this kind, or null when it has none to draw. */
export function groupLine(
  metric: Pick<Metric, "unit">,
  all: readonly PlaceSeries[],
  code: string,
  kind: GroupKind,
): GroupLine | null {
  const id = groupOf(code, kind);
  if (!id) return null;
  const inGroup = new Set(membersOf(kind, id));
  const members = all.filter((s) => inGroup.has(s.code) && s.points.length > 0);
  const byYear = new Map<number, number[]>();
  for (const s of members) {
    for (const p of s.points) byYear.set(p.year, [...(byYear.get(p.year) ?? []), p.value]);
  }
  const points = [...byYear]
    .filter(([, values]) => values.length >= GROUP_MIN)
    .sort(([a], [b]) => a - b)
    .map(([year, values]) => ({
      year,
      value: chartValue(metric, median(values)),
      count: values.length,
    }));
  return points.length > 0 ? { kind, id, members: members.map((s) => s.code), points } : null;
}
