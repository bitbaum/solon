/**
 * Finds the provisions that bear on a question, a few per place so that a
 * comparison between cantons has both sides: the Confederation's rule, then each
 * place's own. The same provision never appears twice.
 */
import type { Database } from "@/lib/db/client";
import { searchProvisions, type ProvisionHit } from "../search";
import type { Plan } from "./plan";
import { ideasQuery, questionIdeas } from "./stems";

/** Wide on purpose: the model that reads the headings next (refine.ts) picks the few that apply. */
export const PER_AUTHORITY = 15;

/**
 * Wide enough for a rule set out over a run of articles: the notice periods of a
 * tenancy are Art. 266a to 266k, and the one for a flat (266c) ranks fourteenth.
 */
export const OWN_WORDS_PER_AUTHORITY = 16;
/** The Confederation and the place asked about; a long list of places is the plan's to search. */
const OWN_WORDS_AUTHORITIES = 4;

export async function retrieve(
  db: Database,
  plan: Plan,
  /** The person's question as typed, searched by its own stems beside the plan (stems.ts). */
  asked = plan.question,
): Promise<ProvisionHit[]> {
  const seen = new Set<string>();
  const out: ProvisionHit[] = [];
  // First what the person's own words find: it does not depend on the plan being any good.
  const own = ideasQuery(questionIdeas(asked));
  if (own) {
    for (const authority of plan.authorities.slice(0, OWN_WORDS_AUTHORITIES)) {
      for (const hit of await searchProvisions(db, {
        tsquery: own,
        authority,
        limit: OWN_WORDS_PER_AUTHORITY,
      })) {
        const key = `${hit.actId}#${hit.path}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(hit);
      }
    }
  }
  // The acts the model points at first, searched with the question's ideas: the rule itself, not a word that ranks.
  for (const act of plan.acts) {
    for (const hit of await searchProvisions(db, {
      groups: plan.groups,
      title: act,
      authorities: plan.authorities,
      limit: 8,
    })) {
      const key = `${hit.actId}#${hit.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(hit);
    }
  }
  for (const authority of plan.authorities) {
    const hits = await searchProvisions(db, {
      groups: plan.groups,
      authority,
      limit: PER_AUTHORITY,
    });
    for (const hit of hits) {
      const key = `${hit.actId}#${hit.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(hit);
    }
  }
  return out;
}
