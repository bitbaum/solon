import { Link } from "@/i18n/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { SessionStatus } from "@/lib/db/enums";
import { auth } from "@/lib/auth";
import { memberForActor } from "@/lib/auth/recognition";
import { db } from "@/lib/db/client";
import { organizations, proposals, votes, votingSessions } from "@/lib/db/schema";
import { genesisOpen } from "@/lib/domain/membership";
import { founderRule, genesisVerdict } from "@/lib/domain/founder";
import { orgBySlug } from "@/lib/domain/org";
import { publicProposals } from "@/lib/domain/law-visibility";

interface NextStep {
  headline: string;
  detail: string;
  href: string;
  cta: string;
}

/**
 * Resolves the single most useful thing *this* viewer can do right now.
 *
 * There is deliberately one answer rather than a menu: the dashboard already
 * lists what exists, and a page that offers five equal options is how a user
 * ends up doing none of them. Order matters — an open vote you have not cast
 * beats everything else, because it expires.
 */
async function nextStep(orgSlug: string): Promise<NextStep> {
  const session = await auth();

  if (!session?.actorId) {
    return {
      headline: "Sign in to take part",
      detail: "Anyone can read along without an account. To vote, sign in and become a member.",
      href: "/join",
      cta: "Get started",
    };
  }

  // The seat is looked up on THIS organization's roster. A seat elsewhere is
  // not a vote here, and treating it as one would offer a ballot the vote
  // spine refuses.
  const org = await orgBySlug(orgSlug);
  const member = org ? await memberForActor(session.actorId, org.id) : null;

  if (!member) {
    const open = await genesisOpen(orgSlug);
    const mine = open && genesisVerdict(session.actorId, founderRule()).allowed;
    return mine
      ? {
          headline: "The founding seat is yours to claim",
          detail: "Nobody has joined yet. Take the first seat with one click.",
          href: "/join",
          cta: "Take the seat",
        }
      : {
          headline: "You can read along",
          detail:
            "You are not a member yet. Members vote on who joins; meanwhile you can see everything that is decided.",
          href: "/proposals",
          cta: "See what is being decided",
        };
  }

  const active = await db.query.votingSessions.findFirst({
    where: and(
      eq(votingSessions.status, SessionStatus.ACTIVE),
      inArray(
        votingSessions.proposalId,
        db
          .select({ id: proposals.id })
          .from(proposals)
          .innerJoin(organizations, eq(proposals.organizationId, organizations.id))
          .where(eq(organizations.slug, orgSlug)),
      ),
    ),
    orderBy: desc(votingSessions.opensAt),
    with: { proposal: true },
  });

  if (active) {
    const alreadyVoted = await db.query.votes.findFirst({
      where: and(eq(votes.sessionId, active.id), eq(votes.memberId, member.id)),
    });
    if (!alreadyVoted) {
      return {
        headline: "There is a vote you have not taken part in",
        detail: `${active.proposal.title}. Voting ends on ${active.closesAt.toISOString().slice(0, 10)}.`,
        href: `/proposals/${active.proposalId}`,
        cta: "Vote",
      };
    }
  }

  const draft = await db.query.proposals.findFirst({
    where: and(
      eq(proposals.status, "DRAFT"),
      publicProposals,
      inArray(
        proposals.organizationId,
        db
          .select({ id: organizations.id })
          .from(organizations)
          .where(eq(organizations.slug, orgSlug)),
      ),
    ),
    orderBy: desc(proposals.createdAt),
  });
  if (draft) {
    return {
      headline: "A suggestion is waiting for its vote to start",
      detail: `${draft.title}. Nobody can vote on it until someone starts the vote.`,
      href: `/proposals/${draft.id}`,
      cta: "Start the vote",
    };
  }

  return {
    headline: "Nothing is waiting on you",
    detail: "There is no vote going on and no suggestion waiting. Want to suggest something?",
    href: "/propose",
    cta: "Suggest something",
  };
}

export default async function NextAction({ orgSlug }: { orgSlug: string }) {
  const step = await nextStep(orgSlug);
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-surface border border-default bg-surface-raised p-5">
      <div className="min-w-0">
        <h2 className="font-semibold text-fg-primary">{step.headline}</h2>
        <p className="mt-1 text-sm text-fg-secondary">{step.detail}</p>
      </div>
      <Link href={step.href} className="btn-primary shrink-0">
        {step.cta}
      </Link>
    </section>
  );
}
