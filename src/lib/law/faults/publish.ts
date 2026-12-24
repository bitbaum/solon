/** From what a check found to the list Solon shows. Pure: files are read and written by scripts/law-faults.ts. */
import type { Reference } from "./corpus";
import type { LawFault, LawFaultKind } from "./types";

const label = (r: Reference) =>
  [
    `Art. ${r.to.article}`,
    r.to.paragraph && `Abs. ${r.to.paragraph}`,
    r.to.letter && `Bst. ${r.to.letter}`,
    r.to.lr !== r.from.lr && `(LR ${r.to.lr})`,
  ]
    .filter(Boolean)
    .join(" ");

export const reviewKey = (r: Reference) =>
  `${r.from.lr}:${r.from.article}>${r.to.lr}:${r.to.article}`;

/** One entry per article and kind, naming everything it points at that is gone. Unread faults are returned apart. */
export function liechtenstein(
  references: readonly Reference[],
  notErrors: Readonly<Record<string, string>>,
  read: ReadonlySet<string>,
): { faults: LawFault[]; unread: string[] } {
  const byId = new Map<string, { fault: LawFault; labels: Set<string> }>();
  const unread = new Set<string>();
  for (const r of references) {
    if (!r.fault || notErrors[reviewKey(r)]) continue;
    const kind: LawFaultKind =
      r.fault.kind === "repealed" ? "repealed-reference" : "missing-reference";
    const id = `li-${r.from.lr}-${r.from.article}-${r.fault.kind}`;
    if (!read.has(id)) unread.add(`${id} (${reviewKey(r)}): ${r.context}`);
    const entry = byId.get(id) ?? {
      fault: {
        id,
        authority: "li",
        act: r.from.lr,
        article: r.from.article,
        kind,
        words: "",
        source: "solon",
      },
      labels: new Set<string>(),
    };
    entry.labels.add(label(r));
    byId.set(id, entry);
  }
  return {
    faults: [...byId.values()].map(({ fault, labels }) => ({
      ...fault,
      words: [...labels].join(", "),
    })),
    unread: [...unread],
  };
}

interface FederalFinding {
  id: string;
  kind: string;
  sr: string;
  art_num: string;
  review: string;
  significance?: string;
  detail: string;
  review_note?: string;
}

const FEDERAL: Record<string, LawFaultKind> = {
  refToRepealedAct: "repealed-reference",
  refToInactive: "repealed-reference",
  danglingRef: "missing-reference",
  trilingualRefMismatch: "languages-differ",
  trilingualSubMismatch: "languages-differ",
  trilingualNumMismatch: "languages-differ",
  trilingualPenalMismatch: "languages-differ",
  trilingualNegFlip: "languages-differ",
  trilingualConjunctionFlip: "languages-differ",
  trilingualBoundFlip: "languages-differ",
  trilingualArtMissing: "languages-differ",
  duplicateDesignation: "numbering",
  designationGap: "numbering",
  labelMarkupDefect: "numbering",
  brokenIngress: "repealed-reference",
  expired: "outdated",
  staleName: "outdated",
  punctuation: "wording",
};

/** swissspidy/lean-ch-law `results/faults.json`: what its review confirmed, typing slips left out. */
export function federal(findings: readonly FederalFinding[]): LawFault[] {
  return findings
    .filter((f) => f.review === "confirmed" && f.significance !== "editorial")
    .map((f) => {
      const kind = FEDERAL[f.kind];
      if (!kind) throw new Error(`unknown kind of finding: ${f.kind}`);
      return {
        id: `ch-${f.id}`,
        authority: "ch",
        act: f.sr,
        article: f.art_num,
        kind,
        words: "",
        note: f.review_note?.trim() || f.detail,
        source: "lean-ch-law",
      };
    });
}

interface CantonalFinding {
  id: string;
  error_type: string;
  scope: string;
  jurisdiction: string;
  source_sr: string;
  source_art: string;
  confidence: string;
  explanation: string;
}

const CANTONAL: Record<string, LawFaultKind> = {
  ref_repealed_act: "repealed-reference",
  ref_repealed_article: "repealed-reference",
  ref_nonexistent_article: "missing-reference",
  ref_future_break: "repealed-reference",
  multilingual_divergence: "languages-differ",
  trilingual_numeric_contradiction: "languages-differ",
  trilingual_modal_contradiction: "languages-differ",
  broken_ingress: "repealed-reference",
  repeated_word: "wording",
  impossible_date: "wording",
};

/** mancap314/swiss-law-audit `data/findings_verified.json`: its cantonal findings it calls certain. */
export function cantonal(findings: readonly CantonalFinding[]): LawFault[] {
  return findings
    .filter((f) => f.scope === "cantonal" && f.confidence === "certo")
    .map((f) => {
      const kind = CANTONAL[f.error_type];
      if (!kind) throw new Error(`unknown kind of finding: ${f.error_type}`);
      return {
        id: `ch-${f.id}`,
        authority: f.jurisdiction.toLowerCase(),
        act: f.source_sr,
        article: /\d+[a-z]*(?:bis|ter|quater)?/.exec(f.source_art)?.[0] ?? "",
        kind,
        words: "",
        note: f.explanation,
        source: "swiss-law-audit",
      };
    });
}
