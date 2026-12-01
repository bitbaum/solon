/**
 * Every place's common tasks, one file per place that has them. A place gets
 * the list of the nearest place above it (or itself) that has one.
 */
import type { PlaceTasks } from "./types";
import { ZURICH_CITY } from "./zurich-city";

export * from "./types";

export const PLACE_TASKS: readonly PlaceTasks[] = [ZURICH_CITY];

/** The tasks for a place by its path: its own, else the nearest place's above it. */
export function tasksFor(path: string | null | undefined): PlaceTasks | null {
  if (!path) return null;
  return (
    [...PLACE_TASKS]
      .filter((p) => path === p.path || path.startsWith(`${p.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0] ?? null
  );
}
