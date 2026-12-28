/** An error in the text of a law, as Solon shows it: what is wrong, where, and who found it. */
export const FAULT_KINDS = [
  "repealed-reference",
  "missing-reference",
  "languages-differ",
  "numbering",
  "wording",
  "outdated",
  "basis-gone",
  "gone-body",
  "contradiction",
  "unequal",
  "other-times",
] as const;
export type LawFaultKind = (typeof FAULT_KINDS)[number];

/** Matters of judgement: shown as questions, never counted as errors. */
const QUESTIONS: readonly LawFaultKind[] = ["contradiction", "unequal", "other-times"];
export const isQuestion = (fault: LawFault): boolean => QUESTIONS.includes(fault.kind);

/** Why something found by the rules for old law is one: a key of the messages under LawErrors.why. */
export const FAULT_REASONS = [
  "twoAges",
  "twoPeriods",
  "madhouse",
  "poorhouse",
  "workShy",
  "wrongNumber",
  "ptt",
  "biga",
  "buwal",
  "guardianship",
  "insuranceCourt",
] as const;
export type FaultReason = (typeof FAULT_REASONS)[number];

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
  /** The law's exact words, where they are the finding. */
  quote?: string;
  /** The other place, where two do not agree. */
  other?: {
    act: string;
    article: string;
    quote: string;
    /** Where Solon does not hold it. */ url?: string;
  };
  why?: FaultReason;
  /** The act in force today in place of the one named in `words`. */
  today?: string;
  /** Key in FAULT_SOURCES. */
  source: string;
}
