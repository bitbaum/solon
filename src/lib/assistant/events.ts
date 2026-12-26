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
    }
  /** No answer passed the check: the sources that bear on the question instead. */
  | { type: "unverified"; ids: string[]; cards: DealingCard[] }
  | { type: "error"; error: string; kind?: "picture" };
