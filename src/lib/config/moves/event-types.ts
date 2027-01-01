import type { z } from "zod";
import type { eventBodySchema } from "@/lib/statistics/records";

/**
 * The parts of a law event (lib/statistics/records) a timeline needs. `effective`
 * is the day it took effect or the office was taken up: the day it was decided is
 * not on every source, so it is not claimed.
 */
export type MoveEvent = Pick<
  z.input<typeof eventBodySchema>,
  "slug" | "title" | "summary" | "evidence"
> & { effective: string; actors: NonNullable<z.input<typeof eventBodySchema>["actors"]> };

export interface MoveEventSet {
  /** Which events are listed, in words the page shows. */
  rule: string;
  /** What the rule or the reading leaves out. */
  leftOut: string;
  /** In date order. */
  events: readonly MoveEvent[];
}
