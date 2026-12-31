/**
 * Dated political and tax-law events shown beside a place's moves (config/moves).
 * A place picks them by a rule it states, never by what the lines seem to do;
 * another place is another entry here with its own rule and file.
 */
import { CALIFORNIA_EVENTS } from "./events-california";
import type { MoveEventSet } from "./event-types";

export type { MoveEvent, MoveEventSet } from "./event-types";

const SETS: Readonly<Record<string, MoveEventSet>> = {
  "united-states/california": CALIFORNIA_EVENTS,
};

/** A place's dated events; null where none were collected. */
export const moveEventsAt = (path: string): MoveEventSet | null => SETS[path] ?? null;
