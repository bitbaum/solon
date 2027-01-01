/**
 * Doing a thing somewhere else: what a move changes, and what it does not. A government states this
 * for the wants where its people may choose another jurisdiction. Nothing is ranked: each option says
 * what an official page asks, and where none could be read it says so.
 */
import type { TaskLink, TaskText } from "./types";

export interface ElsewhereOption {
  place: TaskText;
  /** What the official page asks; absent where no official page could be read. */
  cost?: TaskText;
  /** Why people choose it, as far as anybody has written it, saying who. */
  known?: TaskText;
  links: readonly TaskLink[];
  /** The step-by-step move there, where the government states one (./move.ts). */
  move?: string;
}
export interface Elsewhere {
  /** What still applies to somebody who keeps living or working here. */
  stays: TaskText;
  options: readonly ElsewhereOption[];
  readOn: string;
}
export type ElsewhereByWant = Readonly<Record<string, Elsewhere>>;
