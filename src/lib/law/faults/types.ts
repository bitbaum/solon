/** An error in the text of a law, as Solon shows it: what is wrong, where, and who found it. */
export const FAULT_KINDS = [
  "repealed-reference",
  "missing-reference",
  "languages-differ",
  "numbering",
  "wording",
  "outdated",
] as const;
export type LawFaultKind = (typeof FAULT_KINDS)[number];

export interface LawFault {
  id: string;
  /** Key in config LAW_AUTHORITIES. */
  authority: string;
  /** The act's systematic number (SR, LR, a canton's own). */
  act: string;
  /** The article the error stands in: "19b". Empty when the finder names none. */
  article: string;
  kind: LawFaultKind;
  /** The law's own words, or what they point to. */
  words: string;
  /** What the finder says, in the language they wrote it. Absent when the kind and the words say it. */
  note?: string;
  /** Key in FAULT_SOURCES. */
  source: string;
}
