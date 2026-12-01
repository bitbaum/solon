/**
 * Every place's common tasks, one file per place that has them. A place gets
 * the list of the nearest place above it (or itself) that has one.
 */
import type { PlaceTasks } from "./types";
import { AMSTERDAM_CITY } from "./amsterdam-city";
import { AMSTERDAM_CITY_ADMINISTRATION } from "./amsterdam-city-administration";
import { ZURICH_CITY } from "./zurich-city";
import { ZURICH_CITY_ADMINISTRATION, type PlaceAdministration } from "./zurich-city-administration";

export * from "./types";
export type { PlaceAdministration, PublicDepartment } from "./zurich-city-administration";

export const PLACE_TASKS: readonly PlaceTasks[] = [ZURICH_CITY, AMSTERDAM_CITY];

/** The tasks for a place by its path: its own, else the nearest place's above it. */
export function tasksFor(path: string | null | undefined): PlaceTasks | null {
  if (!path) return null;
  return (
    [...PLACE_TASKS]
      .filter((p) => path === p.path || path.startsWith(`${p.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0] ?? null
  );
}

export const PLACE_ADMINISTRATIONS: readonly PlaceAdministration[] = [
  ZURICH_CITY_ADMINISTRATION,
  AMSTERDAM_CITY_ADMINISTRATION,
];

/** Who runs a place: its own administration, else the nearest one above it. */
export function administrationFor(path: string | null | undefined): PlaceAdministration | null {
  if (!path) return null;
  return (
    [...PLACE_ADMINISTRATIONS]
      .filter((p) => path === p.path || path.startsWith(`${p.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0] ?? null
  );
}
