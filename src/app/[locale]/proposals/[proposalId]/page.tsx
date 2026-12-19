import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import LawChange from "@/components/law/draft/law-change";
import { isFounder } from "@/lib/domain/founder";
import { isHiddenLawProposal, isLawTarget } from "@/lib/domain/law-visibility";
import { isDraftedLaw, lawRefLabel, proposerName, readLawContent } from "@/lib/domain/law-draft";
import { articleOfTarget, citeLang } from "@/lib/law/draft/article";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { proposals } from "@/lib/db/schema";
import { isTestProposal } from "@/lib/domain/test-data";
import { readOptions, sessionAggregate } from "@/lib/domain/voting";
import { methodId } from "@/lib/domain/methods/db-enum";
import { DEFAULT_DOT_BUDGET } from "@/lib/domain/methods";
import VotingInterface from "@/components/dashboard/voting-interface";
import OpenSessionButton from "@/components/governance/open-session-button";
import { auth } from "@/lib/auth";
import { viewerFor } from "@/lib/auth/recognition";
import PageLayout from "@/components/ui/page-layout";
import { CATEGORY_LABEL } from "@/lib/config/governance";
import { votingRules } from "@/lib/domain/plain-words";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; proposalId: string }>;

/** A law change nobody has opened is the founder's alone to see. */
async function hiddenFromViewer(p: { target: string | null; status: string }) {
  return isHiddenLawProposal(p) && !isFounder((await auth())?.actorId);
}

export async function generateMetadata({ params }: { params: Params }) {
  const { proposalId } = await params;
  const proposal = await db.query.proposals.findFirst({
    where: eq(proposals.id, proposalId),
    columns: { title: true, target: true, status: true },
  });
  if (!proposal || (await hiddenFromViewer(proposal))) return {};
  return { title: `${proposal.title} — Solon` };
}

/**
 * One proposal, and whatever the next step on it happens to be: open it, vote
 * on it, or read the decision it produced. The page never renders a dead end —
 * each status has exactly one primary action.
 */
export default async function ProposalPage({ params }: { params: Params }) {
  const { proposalId, locale: raw } = await params;
  const locale = toLocale(raw);
  const proposal = await db.query.proposals.findFirst({
    where: eq(proposals.id, proposalId),
    with: { proposer: true, session: true, organization: true },
  });
  if (!proposal || (await hiddenFromViewer(proposal))) notFound();

  const viewer = await viewerFor((await auth())?.actorId, proposal.organizationId);
  // Test data is for the people who run the organization, not for visitors.
  if (isTestProposal(proposal) && !viewer.seat) notFound();
  const aggregate = proposal.session ? await sessionAggregate(proposal.session.id) : null;
  // A law change that came from a draft reads as the text, the new wording and the evidence.
  const law = isDraftedLaw(proposal) ? readLawContent(proposal.proposedContent) : null;
  const article = law ? await articleOfTarget(db, proposal.target, citeLang(locale)) : null;
  const t = await getTranslations({ locale, namespace: "LawDraft" });

  return (
    <PageLayout
      kicker={
        law ? t("title", { ref: lawRefLabel(proposal.target) }) : CATEGORY_LABEL[proposal.category]
      }
      title={proposal.title}
      description={
        law
          ? t("suggestedBy", { name: proposerName(proposal) })
          : `Suggested by ${proposal.proposer.displayName}`
      }
    >
      <div className={`space-y-8 ${law ? "max-w-4xl" : "max-w-3xl"}`}>
        {law ? (
          <>
            <LawChange content={law} why={proposal.body} officialUrl={article?.officialUrl ?? null} />
            <p className="text-sm text-fg-secondary">{t("endorsement")}</p>
          </>
        ) : (
          <section className="rounded-surface border border-default bg-surface-base p-6">
            <h2 className="headline text-display-3 text-fg-primary">Why</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-fg-primary">
              {proposal.body}
            </p>
          </section>
        )}

        {proposal.status === "DRAFT" && (
          <section className="rounded-surface border border-default bg-surface-base p-6">
            <h2 className="headline text-display-3 text-fg-primary">Nobody can vote yet</h2>
            <p className="mt-3 text-sm text-fg-secondary">
              {isLawTarget(proposal.target)
                ? "Only you can see this. It becomes public when you start the vote."
                : "Anyone can read this suggestion. Voting starts when a member opens it."}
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
              method: methodId(proposal.session.method),
              options: readOptions(proposal.session.options),
              dotBudget: proposal.session.dotBudget ?? DEFAULT_DOT_BUDGET,
            }}
            aggregate={aggregate}
            viewer={viewer}
            here={`/proposals/${proposal.id}`}
          />
        )}

        {article?.actId && (
          <Link
            href={`/law/${article.actId}/amend?at=${encodeURIComponent(article.path)}`}
            className="block text-sm text-fg-secondary underline"
          >
            {t("amend")}
          </Link>
        )}

        <Link
          href="/proposals"
          className="inline-block text-sm text-fg-secondary transition-colors hover:text-fg-primary"
        >
          ← All decisions
        </Link>
      </div>
    </PageLayout>
  );
}
