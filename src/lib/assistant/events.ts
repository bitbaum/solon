import type { ReadyView } from "@/lib/government/ready-text";

/** A page where the thing asked about is done, shown under the answer. */
export interface DealingCard {
  href: string;
  title: string;
  detail?: string;
}

/** What the assistant's route sends while it works. */
export type AssistantEvent =
  | { type: "step"; step: "picture" | "search" | "write" }
  | { type: "activity"; tool: string; detail: string }
  | { type: "sources"; sources: { id: string; text: string; href?: string }[] }
  | {
      type: "done";
      text: string;
      model: string | null;
      by: "own" | "plan" | "free";
      cards: DealingCard[];
      ready?: ReadyView;
    }
  /**
   * What the reader's own words name, in short, while a model still works on the exact question.
   * The answer that ends the turn takes its place.
   */
  | { type: "draft"; text: string }
  /** For someone in danger: whom to call, at once and without a model. Ends the turn. */
  | { type: "help"; text: string; cards: DealingCard[]; ready?: ReadyView }
  /**
   * No model's answer passed the check: the dealing as its own page has it, word for word. `why`,
   * here and below, is what the check or the models said, so failures can be counted.
   */
  | { type: "written"; text: string; cards: DealingCard[]; ready?: ReadyView; why: string }
  /** No model read the question either: the dealings its words come closest to. */
  | { type: "closest"; cards: DealingCard[]; why: string }
  /** No answer passed the check: the sources that bear on the question instead. */
  | { type: "unverified"; ids: string[]; cards: DealingCard[]; why: string }
  | { type: "error"; error: string; kind?: "picture" };
