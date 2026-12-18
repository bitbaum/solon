import { appPaidCaps, fleetPaidCaps, paidDisabled, paidOptedIn } from "@bitbaum/ai-kit";
import { spendSafety, type SpendPathSpec } from "@bitbaum/adminkit/spend";

type Env = Record<string, string | undefined>;

/**
 * CAN ANYTHING COST SOLON MONEY TODAY? (`/manage/money/safety`)
 *
 * Every way this deployment could run up a bill, judged by
 * `@bitbaum/adminkit/spend` from the running settings (names, never values).
 * What is this app's is only this list:
 *
 *   paid-models  the app passes no paid link to any chain
 *                (`src/lib/chat/model-choice.ts`), and ai-kit gives SOLON a
 *                daily paid cap of zero. So never, until a plan is sold.
 *   chat         the free model chain (Groq, OpenRouter free models)
 *   search       the law chat's web research (Brave, Tavily; SearXNG on the
 *                box costs nothing)
 *   mail         sign-in codes and replies through Resend
 *   photos       place photographs on Cloudflare R2
 *   own-key      a reader's own key bills the reader
 *
 * Whether a provider account bills is its plan, which no setting shows.
 */
export const SOLON_SPEND_PATHS = [
  { id: "paid-models", kind: "never" },
  { id: "chat", kind: "account", keys: ["GROQ_API_KEY", "OPENROUTER_API_KEY"] },
  { id: "search", kind: "account", keys: ["BRAVE_SEARCH_API_KEY", "TAVILY_API_KEY"] },
  { id: "mail", kind: "account", keys: ["RESEND_API_KEY"] },
  { id: "photos", kind: "account", keys: ["PHOTOS_S3_ACCESS_KEY_ID"] },
  { id: "own-key", kind: "never" },
] as const satisfies readonly SpendPathSpec[];

export type SolonSpendPath = (typeof SOLON_SPEND_PATHS)[number]["id"];

export function solonSpendSafety(env: Env = process.env) {
  return spendSafety(env, {
    gate: {
      killSwitch: paidDisabled(env),
      optedIn: paidOptedIn("SOLON", env),
      killSwitchName: "AI_PAID_DISABLED=0",
      optInName: "SOLON_AI_PAID_OK=1",
    },
    caps: { solon: appPaidCaps("SOLON", env), fleet: fleetPaidCaps(env) },
    paths: SOLON_SPEND_PATHS,
  });
}
