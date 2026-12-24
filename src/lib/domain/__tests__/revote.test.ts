import { describe, expect, it } from "vitest";
import { DecisionCategory, SessionOutcome, VoteThreshold, VotingMethod } from "@/lib/db/enums";
import { aggregateBallots } from "../methods";
import type { BallotOption, MethodId } from "../methods/types";
import { summarizeAggregate } from "../methods/summary";
import { draftFromQuery } from "../proposal-draft";
import { tieOf } from "../revote";
import { decideOutcome } from "../tally";

const A = { key: "a", label: "Solar roof" };
const B = { key: "b", label: "Heat pump" };
const C = { key: "c", label: "Insulation" };
const rules = { threshold: VoteThreshold.SIMPLE_MAJORITY, quorumPercent: 50, eligibleWeight: 2 };

const TIES: [MethodId, unknown, unknown][] = [
  ["approval", { approved: ["a"] }, { approved: ["b"] }],
  ["dot", { allocations: { a: 3 } }, { allocations: { b: 3 } }],
  ["score", { scores: { a: 5, b: 4 } }, { scores: { a: 4, b: 5 } }],
  ["ranked", { ranking: ["a", "b"] }, { ranking: ["b", "a"] }],
];

const count = (method: MethodId, ballots: [unknown, number][], options: BallotOption[]) =>
  aggregateBallots(
    method,
    ballots.map(([ballot, weight]) => ({ ballot, weight })),
    options,
  );

describe("options that share first place", () => {
  it.each(TIES)("%s: nobody wins, in whatever order the options are listed", (method, x, y) => {
    for (const options of [
      [A, B, C],
      [C, B, A],
    ]) {
      const aggregate = count(
        method,
        [
          [x, 1],
          [y, 1],
        ],
        options,
      );
      const decision = decideOutcome({ aggregate, ...rules });
      expect(decision.outcome).toBe(SessionOutcome.EXPIRED);
      expect(decision.winningOptionKey).toBeNull();
      expect([...decision.tied].sort()).toEqual(["a", "b"]);
      expect(summarizeAggregate(aggregate)).toMatch(/^tied for first: /);
    }
  });

  it.each(TIES)("%s: a hundredth more weight wins", (method, x, y) => {
    const aggregate = count(
      method,
      [
        [x, 1.01],
        [y, 1],
      ],
      [B, A, C],
    );
    const decision = decideOutcome({ aggregate, ...rules });
    expect(decision).toMatchObject({ winningOptionKey: "a", tied: [] });
  });

  it("calls a tie a tie when fractions would drift, and not when only the rounded score agrees", () => {
    const drift = count(
      "approval",
      [
        [{ approved: ["a"] }, 0.1],
        [{ approved: ["a"] }, 0.2],
        [{ approved: ["b"] }, 0.3],
      ],
      [A, B],
    );
    expect(drift.leaders).toHaveLength(2);
    // Means of 5004/1001 and 5003/1001: 4.9990 and 4.9980, both shown as 5.
    const close = count(
      "score",
      [
        [{ scores: { a: 5, b: 5 } }, 1000],
        [{ scores: { a: 4, b: 3 } }, 1],
      ],
      [B, A],
    );
    expect(close.ranked?.map((r) => r.score)).toEqual([5, 5]);
    expect(close.leaders).toEqual(["a"]);
  });

  it("has no tie without enough votes, and no leader when nothing was earned", () => {
    const few = count(
      "approval",
      [
        [{ approved: ["a"] }, 0.2],
        [{ approved: ["b"] }, 0.2],
      ],
      [A, B],
    );
    expect(decideOutcome({ aggregate: few, ...rules }).tied).toEqual([]);
    const zero = count("score", [[{ scores: { a: 0, b: 0 } }, 2]], [A, B]);
    expect(zero.leaders).toEqual([]);
    expect(decideOutcome({ aggregate: zero, ...rules }).tied).toEqual([]);
  });
});

describe("the second vote", () => {
  const aggregate = count(
    "ranked",
    [
      [{ ranking: ["a", "b"] }, 1],
      [{ ranking: ["b", "a"] }, 1],
    ],
    [A, B, C],
  );
  const session = {
    status: "CLOSED" as const,
    outcome: SessionOutcome.EXPIRED as SessionOutcome,
    method: VotingMethod.RANKED,
    ...rules,
  };
  const proposal = { title: "Which work first?", body: "Why.", category: DecisionCategory.SAFETY };
  const read = (href: string) =>
    draftFromQuery(Object.fromEntries(new URL(href, "https://x.test").searchParams));

  it("opens the form with the tied options, the same method and the same category", () => {
    const tie = tieOf({ session, aggregate, proposal, orgSlug: "our-group" })!;
    expect(tie.options).toEqual(["Solar roof", "Heat pump"]);
    expect(new URL(tie.href!, "https://x.test").searchParams.get("org")).toBe("our-group");
    expect(read(tie.href!)).toMatchObject({
      title: "Vote again: Which work first?",
      category: DecisionCategory.SAFETY,
      method: "ranked",
      options: "Solar roof\nHeat pump",
    });
  });

  it("does not pile up its own title when the second vote ties too", () => {
    const again = { ...proposal, title: "Vote again: Which work first?" };
    const tie = tieOf({ session, aggregate, proposal: again, orgSlug: "o" })!;
    expect(read(tie.href!)?.title).toBe("Vote again: Which work first?");
  });

  it("offers no form where another category's rules would silently apply", () => {
    const policy = { ...proposal, category: DecisionCategory.ALLOCATION_POLICY };
    expect(tieOf({ session, aggregate, proposal: policy, orgSlug: "o" })?.href).toBeNull();
  });

  it("leaves running votes and results already given alone", () => {
    const of = (over: object) =>
      tieOf({ session: { ...session, ...over }, aggregate, proposal, orgSlug: "o" });
    expect(of({ status: "ACTIVE", outcome: null })).toBeNull();
    expect(of({ outcome: SessionOutcome.APPROVED })).toBeNull();
  });
});
