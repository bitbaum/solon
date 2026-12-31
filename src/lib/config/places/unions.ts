/**
 * Unions of countries, and who is a member of each: the one place that says so
 * (design: docs/design/2026-12-one-graph.md, "Unions and memberships"). The law
 * of a union applies in every member above the member's own, so the law side
 * reads its members from here (`unionMembers` in src/lib/config/law) and states
 * none of its own; anything else that asks "which union is this country in"
 * asks `unionsOf`.
 *
 * In the graph of authorities a union is a jurisdiction and each membership a
 * dated, sourced `member_of` relation (docs/design/2026-09-places-and-jurisdictions.md
 * §4.5). No such rows are imported yet: this module is the content they will be
 * loaded from, so there is one producer before and after.
 */
import type { LocalizedText } from "./schema";

export interface Union {
  /** A registry key, lower snake case. */
  key: string;
  names: LocalizedText;
  /** The day since which the list below holds as written (ISO 8601). */
  since: string;
  /** Its members, by ISO 3166-1 alpha-2 code. */
  members: readonly string[];
}

export const UNIONS: readonly Union[] = [
  {
    key: "european_union",
    names: {
      en: "European Union",
      de: "Europäische Union",
      fr: "Union européenne",
      it: "Unione europea",
    },
    // The 27 members since the day the United Kingdom left.
    since: "2020-02-01",
    members: [
      ...["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU"],
      ...["IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"],
    ],
  },
];

export const unionOfKey = (key: string): Union | undefined => UNIONS.find((u) => u.key === key);

/** The unions a country is a member of, by its ISO 3166-1 code. */
export const unionsOf = (country: string): Union[] =>
  UNIONS.filter((u) => u.members.includes(country));
