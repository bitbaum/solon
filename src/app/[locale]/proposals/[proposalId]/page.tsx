import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { proposals } from "@/lib/db/schema";
import { isTestProposal } from "@/lib/domain/test-data";
import { countable, readOptions, sessionAggregate } from "@/lib/domain/voting";
import { methodId } from "@/lib/domain/methods/db-enum";
import { DEFAULT_DOT_BUDGET } from "@/lib/domain/methods";
import VotingInterface from "@/components/dashboard/voting-interface";
import OpenSessionButton from "@/components/governance/open-session-button";
import { auth } from "@/lib/auth";
import { viewerFor } from "@/lib/auth/recognition";
import PageLayout from "@/components/ui/page-layout";
import { CATEGORY_LABEL } from "@/lib/config/governance";
import { tieOf } from "@/lib/domain/revote";
import { votingRules } from "@/lib/domain/plain-words";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ proposalId: string }> }) {
  const { proposalId } = await params;
  const proposal = await db.query.proposals.findFirst({
    where: eq(proposals.id, proposalId),
    columns: { title: true },
  });
  return proposal ? { title: `${proposal.title} — Solon` } : {};
}

/**
 * One proposal, and whatever the next step on it happens to be: open it, vote
 * on it, or read the decision it produced. The page never renders a dead end —
 * each status has exactly one primary action.
 */
export default async function ProposalPage({
  params,
}: {
  params: Promise<{ proposalId: string }>;
}) {
  const { proposalId } = await params;
  const proposal = await db.query.proposals.findFirst({
    where: eq(proposals.id, proposalId),
    with: { proposer: true, session: true, organization: true },
  });
  if (!proposal) notFound();

  const viewer = await viewerFor((await auth())?.actorId, proposal.organizationId);
  // Test data is for the people who run the organization, not for visitors.
  if (isTestProposal(proposal) && !viewer.seat) notFound();
  const aggregate = proposal.session ? await sessionAggregate(proposal.session.id) : null;

  return (
    <PageLayout
      kicker={CATEGORY_LABEL[proposal.category]}
      title={proposal.title}
      description={`Suggested by ${proposal.proposer.displayName} in ${proposal.organization.name}`}
    >
      <div className="max-w-3xl space-y-8">
        <section className="rounded-surface border border-default bg-surface-base p-6">
          <h2 className="headline text-display-3 text-fg-primary">Why</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-fg-primary">
            {proposal.body}
          </p>
        </section>

        {proposal.status === "DRAFT" && (
          <section className="rounded-surface border border-default bg-surface-base p-6">
            <h2 className="headline text-display-3 text-fg-primary">Nobody can vote yet</h2>
            <p className="mt-3 text-sm text-fg-secondary">
              Anyone can read this suggestion. Voting starts when a member opens it.
            </p>
            <div className="mt-6">
              <OpenSessionButton proposalId={proposal.id} />
            </div>
          </section>
        )}

        {proposal.session && (
          <VotingInterface
            session={{
              id: proposal.session.id,
              rules: votingRules(proposal.session),
              status: proposal.session.status,
              countable: await countable(proposal.session),
              method: methodId(proposal.session.method),
              options: readOptions(proposal.session.options),
              dotBudget: proposal.session.dotBudget ?? DEFAULT_DOT_BUDGET,
            }}
            aggregate={aggregate}
            tie={tieOf({
              session: proposal.session,
              aggregate,
              proposal,
              orgSlug: proposal.organization.slug,
            })}
            viewer={viewer}
            here={`/proposals/${proposal.id}`}
            org={proposal.organization.slug}
          />
        )}

        <Link
          href={`/orgs/${proposal.organization.slug}`}
          className="inline-block text-sm text-fg-secondary transition-colors hover:text-fg-primary"
        >
          ← Everything {proposal.organization.name} decides
        </Link>
      </div>
    </PageLayout>
  );
}
