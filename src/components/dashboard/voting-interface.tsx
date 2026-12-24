"use client";

import { useMemo, useState } from "react";
import { voteMessage } from "@/lib/bitcoin/message";
import { canonicalBallot, methodSpec, parseBallot } from "@/lib/domain/methods";
import { summarizeAggregate } from "@/lib/domain/methods/summary";
import type { Aggregate, BallotOption, MethodId } from "@/lib/domain/methods/types";
import BallotEditor from "./ballot-editor";
import ActStep from "@/components/governance/act-step";
import { Link } from "@/i18n/navigation";
import type { Tie } from "@/lib/domain/revote";
import type { Viewer } from "@/lib/auth/recognition";
import type { SessionStatus } from "@/lib/db/enums";
import { proposalStanding } from "@/lib/domain/plain-words";

export interface VotingInterfaceProps {
  session: {
    id: string;
    /** Left out where the page's own heading already names the proposal. */
    title?: string;
    rules: string;
    status: SessionStatus;
    /** Everyone has voted, or the time is up: the votes can be counted. */
    countable: boolean;
    method: MethodId;
    options: BallotOption[];
    dotBudget: number;
  };
  aggregate: Aggregate | null;
  /** Set when the vote ended with options sharing first place. */
  tie: Tie | null;
  /** Who is looking — decides whether they get the one-click vote. */
  viewer: Viewer;
  /** Where "sign in" should bring them back to. */
  here: string;
  /** The group whose vote this is. */
  org?: string;
}

interface VoteVerdict {
  stored: boolean;
  verified: boolean;
  reason?: string;
  aggregate?: Aggregate;
  countable?: boolean;
}

/** The ballot a method starts on, so the form is never in an invalid state. */
function emptyBallot(method: MethodId): unknown {
  switch (method) {
    case "single_choice":
      return { method, choice: "yes" };
    case "consent":
      return { method, response: "agree" };
    case "approval":
      return { method, approved: [] };
    case "dot":
      return { method, allocations: {} };
    case "score":
      return { method, scores: {} };
    case "ranked":
      return { method, ranking: [] };
  }
}

/**
 * A member votes with one click: they are signed in, the seat is theirs, and
 * pressing Vote is the vote. Voting again before the session closes replaces
 * the earlier ballot.
 *
 * Signing is the optional stronger path, for a member with a registered key:
 * they sign the canonical vote message with their own wallet (Sparrow,
 * Electrum, Bitcoin Core `signmessage`) and paste the signature. The message is
 * built by the same `canonicalBallot` the server verifies against, so "sign
 * exactly this" is a guarantee rather than a hope.
 */
export default function VotingInterface({
  session,
  aggregate,
  tie,
  viewer,
  here,
  org,
}: VotingInterfaceProps) {
  const spec = methodSpec(session.method);
  const [ballot, setBallot] = useState<unknown>(() => emptyBallot(session.method));
  const [address, setAddress] = useState(viewer.seat?.bitcoinAddress ?? "");
  const [signature, setSignature] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [verdict, setVerdict] = useState<VoteVerdict | null>(null);

  const [uncounted, setUncounted] = useState<string | null>(null);

  const isOpen = session.status === "ACTIVE";

  // A ballot only earns a message once it is actually valid for this method —
  // showing text to sign for a half-filled ballot would invite signing it.
  const { message, invalid } = useMemo(() => {
    const parsed = parseBallot(session.method, ballot, session.options, {
      dotBudget: session.dotBudget,
    });
    if (!parsed.ok) return { message: null, invalid: parsed.error };
    if (!address) return { message: null, invalid: null };
    const canonical = canonicalBallot(session.method, parsed.ballot, {
      dotBudget: session.dotBudget,
    });
    return {
      message: voteMessage({ sessionId: session.id, choice: canonical, memberAddress: address }),
      invalid: null,
    };
  }, [ballot, address, session.id, session.method, session.options, session.dotBudget]);

  const liveAggregate = verdict?.aggregate ?? aggregate;

  async function submit(withKey: boolean) {
    setSubmitting(true);
    setVerdict(null);
    try {
      const res = await fetch(`/api/sessions/${session.id}/votes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ballot, ...(withKey ? { address, signature } : {}) }),
      });
      setVerdict(await res.json());
    } catch {
      setVerdict({
        stored: false,
        verified: false,
        reason: "the connection dropped. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function countVotes() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${session.id}/close`, { method: "POST" });
      if (res.ok) return window.location.reload();
      setUncounted("The votes could not be counted yet. Please try again in a minute.");
    } catch {
      setUncounted("The connection dropped. Please try again.");
    }
    setSubmitting(false);
  }

  return (
    <section className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="headline text-display-3 text-fg-primary">{session.title ?? "The vote"}</h2>
          <p className="text-sm text-fg-secondary">{session.rules}</p>
        </div>
        <div className="text-right text-sm text-fg-secondary shrink-0">
          {proposalStanding(session.status)}
        </div>
      </header>

      <div className="rounded-surface border border-default p-4 bg-surface-raised">
        <h3 className="font-semibold text-fg-primary">{spec.label}</h3>
        <p className="mt-1 text-sm text-fg-secondary">{spec.summary}</p>
      </div>

      {!isOpen && (
        <div className="rounded-surface border border-default p-4 bg-surface-raised text-sm text-fg-primary">
          Voting has ended. The result is below. Anyone can also download the{" "}
          <a
            href={`/api/v1/decisions/${session.id}`}
            className="font-semibold text-accent hover:text-accent-dark"
          >
            full record of this vote
          </a>
          , which can be checked without trusting us.
        </div>
      )}

      {isOpen && (
        <div className="rounded-surface border border-default p-4 bg-surface-raised space-y-4">
          {!viewer.seat && (
            <p className="text-sm text-fg-secondary">
              {viewer.signedIn ? (
                "You are not a member of this group, so you can follow this vote but not take part."
              ) : (
                <>
                  Members vote here with one click.{" "}
                  <a
                    href={`/join?${new URLSearchParams({ ...(org ? { org } : {}), next: here })}`}
                    className="font-semibold text-fg-primary underline underline-offset-2"
                  >
                    Sign in to vote
                  </a>
                </>
              )}
            </p>
          )}

          <BallotEditor
            method={session.method}
            options={session.options}
            dotBudget={session.dotBudget}
            ballot={ballot}
            onChange={setBallot}
          />

          {invalid && <p className="text-sm text-fg-secondary">{invalid}</p>}

          <ActStep
            label={verdict?.stored ? "Change my vote" : "Vote"}
            onAct={viewer.seat ? () => submit(false) : undefined}
            disabled={invalid !== null}
            submitting={submitting}
            rejection={
              verdict && !verdict.stored
                ? `Your vote was not counted: ${verdict.reason ?? "something went wrong. Please try again."}`
                : null
            }
            signing={
              // A seat without a key has nothing to sign with; everyone else may sign.
              viewer.seat && !viewer.seat.bitcoinAddress
                ? undefined
                : {
                    fields: viewer.seat ? undefined : (
                      <div>
                        <label
                          className="block text-sm font-medium text-fg-primary"
                          htmlFor="vote-address"
                        >
                          Your registered Bitcoin address
                        </label>
                        <input
                          id="vote-address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value.trim())}
                          placeholder="bc1… or 1…"
                          className="mt-1 w-full rounded-control border border-default bg-surface-base px-3 py-2 font-mono text-sm text-fg-primary"
                        />
                      </div>
                    ),
                    message,
                    hint: "your wallet",
                    signature,
                    onSignatureChange: setSignature,
                    onSubmitSigned: () => submit(true),
                  }
            }
          />

          {verdict?.stored && (
            <p className="rounded-control border border-status-positive/40 bg-surface-base p-3 text-sm text-fg-primary">
              Your vote is counted. You can change it until voting ends.
            </p>
          )}
        </div>
      )}

      {isOpen && (session.countable || verdict?.countable) && (
        <div className="space-y-3 rounded-surface border border-default bg-surface-raised p-4">
          <p className="text-sm text-fg-secondary">
            There is nobody left to wait for. Counting ends the vote, and its result takes effect.
          </p>
          <button
            type="button"
            onClick={() => void countVotes()}
            disabled={submitting}
            className="btn-secondary min-h-11"
          >
            Count the votes
          </button>
          {uncounted && (
            <p role="alert" className="text-sm font-medium text-fg-primary">
              {uncounted}
            </p>
          )}
        </div>
      )}

      {tie && (
        <div className="space-y-4 rounded-surface border border-default bg-surface-raised p-4">
          <h3 className="font-semibold text-fg-primary">It is a tie</h3>
          <p className="text-sm text-fg-secondary">
            These options share first place, so nothing has been decided: {tie.options.join(", ")}.{" "}
            {tie.href
              ? "Members can vote again, only between them."
              : "Whoever suggested it can start a new vote, only between them."}
          </p>
          {tie.href && (
            <Link href={tie.href} className="btn-primary">
              Vote again
            </Link>
          )}
        </div>
      )}

      <Result aggregate={liveAggregate} final={!isOpen} />
    </section>
  );
}

function Result({ aggregate, final }: { aggregate: Aggregate | null; final: boolean }) {
  return (
    <div className="rounded-surface border border-default p-4 bg-surface-raised">
      <h3 className="font-semibold text-fg-primary">{final ? "Result" : "Result so far"}</h3>
      <p className="mt-1 text-sm text-fg-secondary">{summarizeAggregate(aggregate)}</p>

      {aggregate?.ranked && aggregate.ranked.length > 0 && (
        <ol className="mt-3 space-y-2">
          {aggregate.ranked.map((r, i) => (
            <li key={r.key}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-fg-primary">
                  {i + 1}. {r.label}
                  {aggregate.condorcetKey === r.key && i !== 0 && (
                    <span className="ml-2 text-xs text-fg-secondary">
                      beats every option head-to-head
                    </span>
                  )}
                </span>
                <span className="font-mono text-fg-secondary">
                  {r.score} · {r.percent}%
                </span>
              </div>
              <div className="mt-1 h-1 w-full bg-surface-base border border-default">
                <div
                  className="h-full bg-accent"
                  style={{ width: `${Math.min(100, r.percent)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {aggregate?.decisive && (
        <div className="mt-3 grid grid-cols-3 gap-4 text-center">
          <Count
            label={aggregate.method === "consent" ? "AGREE" : "YES"}
            value={aggregate.decisive.for}
          />
          <Count
            label={aggregate.method === "consent" ? "OBJECT" : "NO"}
            value={aggregate.decisive.against}
          />
          <Count label="ABSTAIN" value={aggregate.decisive.abstain} />
        </div>
      )}

      {aggregate?.objections && aggregate.objections.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-semibold text-fg-primary">
            Objections to resolve before this can pass
          </h4>
          {aggregate.objections.map((o, i) => (
            <p
              key={i}
              className="text-sm text-fg-secondary rounded-control border border-default bg-surface-base p-3"
            >
              {o.rationale ?? "(no reason given)"}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-xl font-semibold text-fg-primary">{value}</div>
      <div className="text-xs text-fg-secondary">{label}</div>
    </div>
  );
}
