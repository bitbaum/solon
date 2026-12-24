/** What the assistant's route sends while it works. */
export type AssistantEvent =
  | { type: "step"; step: "search" | "write" }
  | { type: "activity"; tool: string; detail: string }
  | { type: "sources"; sources: { id: string; text: string; href?: string }[] }
  | { type: "done"; text: string; model: string | null; by: "own" | "plan" | "free" }
  /** No answer passed the check: the sources that bear on the question instead. */
  | { type: "unverified"; ids: string[] }
  | { type: "error"; error: string };
