/** The shape of one government; the registry of them is governments.ts. */
import type { ElsewhereByWant } from "./elsewhere";
import type { LifeEvent } from "./life-event";
import type { Move } from "./move";
import type { Process } from "./process";
import type { TaskText } from "./types";
import type { Office } from "./zurich/parse";
import type { Helper } from "./help";
import type { WantWays } from "./want-ways";

export interface Government {
  /** Its address: /government/<id>. */
  id: string;
  /**
   * The place it governs, as the places have it. Its level is that place's level in its country's
   * pack, and the government above it is the one whose place this one lies in: both are read from
   * this path (src/lib/government/governments.ts, place-level.ts) and stated nowhere else.
   */
  path: string;
  /** False where the atlas has no page for it: its record is then the level above's. */
  atlas?: false;
  /** What most people come for here, where the order of ./demand.ts (a Swiss study) does not fit. */
  most?: readonly string[];
  /** The day its organisations' pages were read, where not HELP_READ_ON (./help.ts). */
  helpReadOn?: string;
  /** As its people call the place, and as the level that decides. */
  place: TaskText;
  name: TaskText;
  /** Who should choose it. */
  hint: TaskText;
  processes: readonly Process[];
  /** Which of its own plans and dealings answer the six doors' wants. */
  wants?: WantWays;
  /** Wants its people may meet in another jurisdiction, and what that changes. */
  elsewhere?: ElsewhereByWant;
  /** Moves to another jurisdiction, step by step: /government/<place>/move/<id>. */
  moves?: readonly Move[];
  /** The language its offices are written to in; a level inherits it from the one above. */
  language?: "de" | "en";
  /** Its people hold Switzerland's residence permits (permit-guide.ts). */
  swissPermits?: true;
  /** Dealings of the levels above that this one tells for itself. */
  covers?: readonly string[];
  events?: readonly LifeEvent[];
  /** Organisations that help here where an authority does not, or sooner. */
  helpers?: readonly Helper[];
  /** Offices that are in no directory of their own. */
  offices?: readonly Office[];
  /** The day those offices' pages were read. */
  readOn?: string;
  /** How a question names it. */
  named?: RegExp;
  /** When someone may be in danger: the number of the police, and the dealings to show at once. */
  help: { police: string; crisis: string; violence: string };
}
