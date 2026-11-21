/**
 * The World Bank's groups of economies, by region and by income level
 * (groups.json, `scripts/world-groups.ts`), so a place is compared with its
 * peers as the Bank groups them, not with a list Solon chose.
 */
import data from "./groups.json";

export type GroupKind = "region" | "income";

export const GROUPS_SOURCE = data.source;

const ECONOMIES = data.economies as Readonly<Record<string, { region: string; income: string }>>;

/** The group a place (ISO 3166-1 alpha-2) is in, or null when the Bank does not group it. */
export function groupOf(code: string, kind: GroupKind): string | null {
  return ECONOMIES[code]?.[kind] ?? null;
}

/** Every economy in a group, by ISO 3166-1 alpha-2. */
export function membersOf(kind: GroupKind, id: string): string[] {
  return Object.entries(ECONOMIES)
    .filter(([, g]) => g[kind] === id)
    .map(([code]) => code);
}

/** The ids of every group of a kind, as the Bank keys them (`ECS`, `HIC`). */
export const GROUP_IDS: Readonly<Record<GroupKind, readonly string[]>> = {
  region: Object.keys(data.regions),
  income: Object.keys(data.incomes),
};
