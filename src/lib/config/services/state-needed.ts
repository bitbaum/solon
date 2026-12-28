import type { ProvisionRef } from "@/lib/law/ask/refs";
import { federal } from "./process";

/**
 * "Do you need the state for this?", for the dealings where the law itself
 * answers it. `no`: people may do it among themselves; `partly`: the state is
 * needed later, or only from some size on; `yes`: the law leaves it to the
 * state alone. The sentences are `Government.state.why.<key>`. Read in the acts
 * on 2026-12-28 (ZGB and OR as of 2026-01-01, ZPO and SchKG as of 2025-01-01).
 */
export interface StateNeeded {
  key:
    | "association"
    | "will"
    | "care"
    | "claim"
    | "business"
    | "company"
    | "debts"
    | "marriage"
    | "divorce";
  answer: "no" | "partly" | "yes";
  law: readonly ProvisionRef[];
}
const will: StateNeeded = { key: "will", answer: "no", law: federal("210", "505") };
const debts: StateNeeded = { key: "debts", answer: "partly", law: federal("281.1", "8a") };

export const STATE_NEEDED: Readonly<Record<string, StateNeeded>> = {
  association: { key: "association", answer: "no", law: federal("210", "60", "61") },
  inheritance: will,
  "ch-inheritance": will,
  "care-directive": { key: "care", answer: "partly", law: federal("210", "361", "363") },
  "small-claim": { key: "claim", answer: "no", law: federal("272", "354", "361", "387") },
  "sole-business": { key: "business", answer: "partly", law: federal("220", "931") },
  gmbh: { key: "company", answer: "yes", law: federal("220", "777", "779") },
  "debt-extract": debts,
  "ch-debts": debts,
  marry: { key: "marriage", answer: "yes", law: federal("210", "97") },
  divorce: { key: "divorce", answer: "yes", law: federal("210", "111") },
};
