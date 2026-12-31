/**
 * Moving a company to another jurisdiction, or starting it there: what changes and what stays, the
 * steps of each case, the way back, and how the place moved to has been changing. A government
 * states this; one page draws it. Only what was read on an official or named page is written, and
 * what was not is said to be not checked.
 */
import type { TaskLink, TaskText } from "./types";

export interface MoveStep {
  title: TaskText;
  does?: TaskText;
  who: TaskText;
  fee: TaskText;
  deadline: TaskText;
  /** A deadline or a trap that must not be missed. */
  alert?: TaskText;
  links: readonly TaskLink[];
}

/** The certificate the page can write from what a person types. */
export type CertificateKind = "corporation" | "llc";

export interface MoveCase {
  id: string;
  title: TaskText;
  /** Said above the steps. */
  alerts: readonly TaskText[];
  steps: readonly MoveStep[];
  paper?: CertificateKind;
}

/** Something somebody did or counted, with who says so. */
export interface Sourced {
  text: TaskText;
  source: TaskLink;
}

export interface DatedChange extends Sourced {
  /** ISO day, or the year where the day was not checked. */
  date: string;
  who: TaskText;
}

export interface Move {
  id: string;
  title: TaskText;
  changes: readonly TaskText[];
  stays: readonly TaskText[];
  cases: readonly MoveCase[];
  back: readonly MoveCase[];
  /** How the place moved to has been changing: evidence from both sides, no verdict. */
  direction: {
    changes: readonly DatedChange[];
    left: readonly Sourced[];
    stayed: readonly Sourced[];
    reasons: readonly Sourced[];
  };
  notChecked: readonly TaskText[];
  readOn: string;
}
