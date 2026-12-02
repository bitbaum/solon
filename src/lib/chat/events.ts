import type { SurveyPlace } from "@/lib/law/ask/survey";

export type ChatEvent =
  | { type: "text"; text: string }
  /** `by`: whose model wrote it, the reader's own key or Solon's free ones (model-choice.ts). */
  | { type: "done"; text: string; model: string; by?: "own" | "plan" | "free" }
  | { type: "error"; error: string };

/** What the law chat sends while it works: a step, the sources found, then the answer. */
export type LawChatEvent =
  | { type: "step"; step: "plan" | "search" | "check" | "research" | "write" }
  /** What the research step is doing: `web:<query>`, `read:<url>`, `law:<anchor>`, `search:<words>`. */
  | { type: "activity"; label: string }
  | { type: "plan"; authorities: string[]; acts: string[]; groups: string[][] }
  | { type: "sources"; sources: { id: string; label: string; detail: string; href: string }[] }
  /** A question about WHERE: each place's verdict, for the map under the answer (survey.ts). */
  | { type: "survey"; places: SurveyPlace[] }
  /** The first try at the answer broke; what was shown is discarded and a second try follows. */
  | { type: "restart" }
  | ChatEvent;
