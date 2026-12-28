/**
 * What happens in a life, and every dealing with the authorities it brings,
 * in order. A step is one of the processes with when to do it, or a step of
 * its own where no office is involved.
 *
 * An event with a `plan` becomes the reader's own: it asks a few questions,
 * and its steps say for whom they are (`if`) and when (`due`, counted from the
 * reader's day). Everything else, the dates, what is next, the calendar and
 * the letters, is the same for every event of every place
 * (lib/government/plan.ts), so another commune is only its own steps.
 */
import type { TaskLink, TaskText } from "./types";

/** So long after the reader's day (before it, where negative), or on the next such day of a year. */
export type Term =
  { days: number } | { months: number } | { /** mm-dd, in the year after */ nextYear: string };

export interface StepLetter {
  /** German: the office or the landlord reads it. {day}, {old} and {new} are put in on the reader's device. */
  subject: string;
  text: string;
  /** Who gets it; absent where only the reader knows (their landlord). */
  to?: readonly string[];
  /** Where the office takes it by email. */
  email?: string;
}

export interface EventStep {
  when: TaskText;
  /** The id of a process. */
  process?: string;
  /** Its own name in the event: the process's where absent. Needed where two steps share a process. */
  id?: string;
  title?: TaskText;
  /** Why it matters here, or the step itself when it is no process. */
  note?: TaskText;
  /** For whom: the answers it is for, by question. A question not answered rules nothing out. */
  if?: Readonly<Record<string, readonly string[]>>;
  due?: { from?: Term; by?: Term };
  /** What to have ready and where to do it, where the process does not say it for this case. */
  bring?: readonly TaskText[];
  links?: readonly TaskLink[];
  letter?: StepLetter;
}

export interface PlanQuestion {
  id: string;
  ask: TaskText;
  /** Whether several answers can be true at once. */
  several?: boolean;
  /** `means`: what a model must know to choose it, where the label leaves room for a mistake. */
  options: readonly { id: string; label: TaskText; means?: string }[];
}
export interface PlanAsk {
  /** What the reader's day is: "When do you move in?" */
  day: TaskText;
  /** Whether that day is usually over: a letter that came, not a move to come. */
  past?: boolean;
  /** What someone might say, in one sentence. */
  example: TaskText;
  questions: readonly PlanQuestion[];
}

export interface LifeEvent {
  id: string;
  title: TaskText;
  lead: TaskText;
  steps: readonly EventStep[];
  plan?: PlanAsk;
  /** The dealings this plan takes a person through: an answer that names one offers the plan first. */
  answers?: readonly string[];
  /** The dealings it helps with in part, and is offered after. */
  beside?: readonly string[];
}

export const step = (when: TaskText, process: string, note?: TaskText): EventStep => ({
  when,
  process,
  ...(note && { note }),
});
export const say = (when: TaskText, note: TaskText): EventStep => ({ when, note });
