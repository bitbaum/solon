/**
 * The abbreviations a citation may name an act by, and the systematic number
 * each stands for. Reviewed by hand: every row was checked on 2026-12-07
 * against what `/api/v1/law/acts?number=<n>&authority=<ch|li>` holds (the act
 * exists, is in force, and its title is the act the abbreviation names).
 *
 * The first abbreviation of a row is the German one, the one the answer gives
 * back; the others are the French and Italian forms. An abbreviation two
 * jurisdictions share (ZPO, StGB) is ambiguous without `jurisdiction=`: the
 * cite answers with both as candidates.
 */

export type Jurisdiction = "CH" | "LI";

export interface ActAlias {
  jurisdiction: Jurisdiction;
  /** The authority key in the law register. */
  authority: "ch" | "li";
  /** SR number (Switzerland) or LR number (Liechtenstein), as the register stores it. */
  number: string;
  abbreviations: readonly string[];
}

export const JURISDICTIONS: Record<Jurisdiction, { authority: "ch" | "li"; system: "SR" | "LR" }> =
  {
    CH: { authority: "ch", system: "SR" },
    LI: { authority: "li", system: "LR" },
  };

export const ACT_ALIASES: readonly ActAlias[] = [
  // Swiss federal law (SR).
  { jurisdiction: "CH", authority: "ch", number: "220", abbreviations: ["OR", "CO"] },
  { jurisdiction: "CH", authority: "ch", number: "210", abbreviations: ["ZGB", "CC"] },
  { jurisdiction: "CH", authority: "ch", number: "272", abbreviations: ["ZPO", "CPC"] },
  { jurisdiction: "CH", authority: "ch", number: "281.1", abbreviations: ["SchKG", "LP", "LEF"] },
  { jurisdiction: "CH", authority: "ch", number: "311.0", abbreviations: ["StGB", "CP"] },
  { jurisdiction: "CH", authority: "ch", number: "312.0", abbreviations: ["StPO", "CPP"] },
  { jurisdiction: "CH", authority: "ch", number: "101", abbreviations: ["BV", "Cst", "Cost"] },
  {
    jurisdiction: "CH",
    authority: "ch",
    number: "641.20",
    abbreviations: ["MWSTG", "LTVA", "LIVA"],
  },
  { jurisdiction: "CH", authority: "ch", number: "642.11", abbreviations: ["DBG", "LIFD"] },
  { jurisdiction: "CH", authority: "ch", number: "822.11", abbreviations: ["ArG", "LTr", "LL"] },
  { jurisdiction: "CH", authority: "ch", number: "173.110", abbreviations: ["BGG", "LTF"] },
  { jurisdiction: "CH", authority: "ch", number: "235.1", abbreviations: ["DSG", "LPD"] },
  // Added 2026-12-16 for law drafts: its Fedlex title ends "(Betäubungsmittelgesetz, BetmG)",
  // which the title fallback does not read.
  { jurisdiction: "CH", authority: "ch", number: "812.121", abbreviations: ["BetmG", "LStup"] },
  // Liechtenstein (LR). ABGB, ZPO and StGB number their provisions in §.
  { jurisdiction: "LI", authority: "li", number: "216.0", abbreviations: ["PGR"] },
  { jurisdiction: "LI", authority: "li", number: "210.0", abbreviations: ["ABGB"] },
  { jurisdiction: "LI", authority: "li", number: "271.0", abbreviations: ["ZPO"] },
  { jurisdiction: "LI", authority: "li", number: "281.0", abbreviations: ["EO"] },
  { jurisdiction: "LI", authority: "li", number: "283.0", abbreviations: ["RSO"] },
  { jurisdiction: "LI", authority: "li", number: "311.0", abbreviations: ["StGB"] },
];

const fold = (s: string) => s.normalize("NFC").replace(/\.$/, "").toLowerCase();

/** The acts an abbreviation names, in the jurisdiction given or in all. Pure. */
export function aliasesFor(abbreviation: string, jurisdiction?: Jurisdiction): ActAlias[] {
  const key = fold(abbreviation);
  return ACT_ALIASES.filter(
    (a) =>
      (!jurisdiction || a.jurisdiction === jurisdiction) &&
      a.abbreviations.some((x) => fold(x) === key),
  );
}

/** The German abbreviation of an act by its number, when the table has one. Pure. */
export function abbreviationOf(authority: string, number: string | null): string | null {
  if (!number) return null;
  return (
    ACT_ALIASES.find((a) => a.authority === authority && a.number === number)?.abbreviations[0] ??
    null
  );
}

/** "CH" for "ch", "LI" for "li"; null for any other authority. Pure. */
export function jurisdictionOf(authority: string): Jurisdiction | null {
  return authority === "ch" ? "CH" : authority === "li" ? "LI" : null;
}
