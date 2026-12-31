/**
 * What a reform programme says at one revision, and what an author or a
 * supporter puts their name to (design: docs/design/2026-12-reform-programme.md).
 *
 * The content hash uses the same canonical JSON as proposals and amendments
 * (src/lib/domain/canonical.ts). It covers every item by the amendment it is,
 * the revision number and that revision's own content hash, so a programme
 * revision names the exact words of every draft in it, and whoever can check
 * an amendment's hash can check a programme's.
 */
import { contentHashOf } from "@/lib/domain/canonical";

/** One draft of a programme: an amendment, or a draft made from a model, at one revision. */
export interface ProgrammeItem {
  /** The amendment's id. */
  amendment: string;
  revision: number;
  /** That revision's content hash (src/lib/law/amend/hash.ts). */
  contentHash: string;
  /** One line by the programme's author on what the item is for. */
  note?: string;
}

/** Everything a programme revision says, and nothing added to it. */
export interface ProgrammeContent {
  /** Key in LAW_AUTHORITIES: the authority the programme is for. */
  authority: string;
  title: string;
  /** The aim, in one sentence. */
  aim: string;
  /** In the author's order. */
  items: readonly ProgrammeItem[];
}

export const PROGRAMME_LIMITS = { items: 40, title: 200, aim: 400, note: 200 } as const;

/** sha256 of the programme's canonical JSON: what its filing and support as one bind to. */
export const programmeHash = (content: ProgrammeContent): string =>
  contentHashOf({ ...content, kind: "programme" });

/**
 * The message an author signs to file a programme revision, and a supporter to
 * stand behind all of it or to stop. Its first line is used by no other
 * message, so a signature over it can never be shown as a vote, a proposal or
 * support for a single amendment.
 */
export function programmeMessage(params: {
  act: "file" | "support" | "withdraw";
  programmeId: string;
  revision: number;
  contentHash: string;
  address: string;
}): string {
  return [
    "Law reform programme",
    `act:${params.act}`,
    `programme:${params.programmeId}`,
    `revision:${params.revision}`,
    `content:${params.contentHash}`,
    `signer:${params.address}`,
  ].join("\n");
}

/** One person's standing behind a programme revision as it was declared: their name on each item. */
export interface DeclaredSupport {
  /** Their name on the programme. */
  supporter: string;
  proof: "ACCOUNT" | "BIP137";
  /** Their name on each item, by amendment id. */
  names: Readonly<Record<string, string>>;
}

export interface ProgrammeSupportCount {
  /** People who said they support all of it and whose support stands on every item now. */
  total: number;
  signed: number;
  account: number;
}

/**
 * Who supports all of a programme revision now. Pure: a declaration counts
 * while the person's latest row on every item of the revision is a support.
 * `stands(amendment, name)` answers that for one item. A person who withdraws
 * from one item is no longer counted, with nothing rewritten; supporting that
 * item again counts them again.
 */
export function countProgrammeSupport(
  items: readonly Pick<ProgrammeItem, "amendment">[],
  declared: readonly DeclaredSupport[],
  stands: (amendment: string, name: string) => boolean,
): ProgrammeSupportCount {
  if (items.length === 0) return { total: 0, signed: 0, account: 0 };
  // One declaration per person: the latest given wins (the caller passes them oldest first).
  const latest = new Map(declared.map((d) => [d.supporter, d]));
  const standing = [...latest.values()].filter((d) =>
    items.every((item) => {
      const name = d.names[item.amendment];
      return name !== undefined && stands(item.amendment, name);
    }),
  );
  return {
    total: standing.length,
    signed: standing.filter((d) => d.proof === "BIP137").length,
    account: standing.filter((d) => d.proof === "ACCOUNT").length,
  };
}
