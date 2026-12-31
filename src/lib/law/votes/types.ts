/**
 * How a parliament voted, in one shape for every parliament (design: docs/design/2026-12-who-passed-it.md).
 * A parliament is one reader: it lists its records and reads one of them. What follows (keeping the
 * original, adding up by party, finding the law, the pages) is the same for all and never names a country.
 */

/** One ballot as the record prints it. It lives in memory while a record is read and is never stored. */
export interface Ballot {
  name: string;
  choice: Choice;
  /** The group the record itself names, when it does. */
  group?: string;
}
export const CHOICES = ["yes", "no", "abstain", "absent"] as const;
export type Choice = (typeof CHOICES)[number];
export type Tally = Record<Choice, number>;

export interface RecordedVote {
  /** The record's own handle for the vote, stable across readings. */
  ref: string;
  /** When it was taken, local time as the record prints it: YYYY-MM-DDTHH:MM:SS. */
  takenAt: string;
  /** What was before the parliament, in its own words. */
  matter: string;
  /** What exactly was voted on: "Schlussabstimmung". */
  question: string;
  /** Whether this vote passed or refused the matter as a whole. */
  final: boolean;
  totals: Tally;
  /** The official page or file a reader can open. */
  url: string;
  ballots: Ballot[];
  /** How each group voted, when the record adds that up itself. */
  groups?: GroupTally[];
}

export interface VotesRead {
  votes: RecordedVote[];
  refused: { takenAt: string; why: string }[];
}

export interface VoteRecordRef {
  ref: string;
  url: string;
}

export interface VoteReader {
  key: string;
  /** Key in config LAW_AUTHORITIES: whose law these votes make. */
  authority: string;
  homepage: string;
  /** The parliament's own hosts; nothing is read from anywhere else. */
  hosts: readonly string[];
  list(doFetch: typeof fetch): Promise<VoteRecordRef[]>;
  /** The votes in one record. A vote whose names do not add up to its counts is refused, not guessed. */
  read(bytes: Uint8Array, record: VoteRecordRef): Promise<VotesRead>;
  /** Which group a person belonged to that day, for a parliament whose records do not say. */
  groups?(doFetch: typeof fetch): Promise<(name: string, takenAt: string) => string | null>;
}

/** What is kept of a vote's ballots: how each group voted, with those whose group is unknown counted apart. */
export interface GroupTally extends Tally {
  group: string | null;
}

export function byGroup(
  ballots: readonly Ballot[],
  groupOf: (name: string) => string | null,
): GroupTally[] {
  const groups = new Map<string | null, GroupTally>();
  for (const ballot of ballots) {
    const group = ballot.group ?? groupOf(ballot.name);
    const row = groups.get(group) ?? { group, yes: 0, no: 0, abstain: 0, absent: 0 };
    row[ballot.choice] += 1;
    groups.set(group, row);
  }
  const size = (g: GroupTally) => g.yes + g.no + g.abstain + g.absent;
  return [...groups.values()].sort((a, b) => size(b) - size(a));
}
