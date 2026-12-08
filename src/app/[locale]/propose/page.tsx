import { Link } from "@/i18n/navigation";
import { auth, authEnabled } from "@/lib/auth";
import EntryLinks, { ENTRY_COST } from "@/components/auth/entry-links";
import { memberForActor } from "@/lib/auth/recognition";
import { orgBySlug, primaryOrg } from "@/lib/domain/org";
import FileProposal from "@/components/governance/file-proposal";
import PageLayout from "@/components/ui/page-layout";
import { draftFromQuery, rawQueryString, type Query } from "@/lib/domain/proposal-draft";

export const metadata = { title: "Suggest something — Solon" };
export const dynamic = "force-dynamic";

/**
 * Reachable directly, and pre-filled from a link: OrangeCat's "Govern it with
 * Solon" button, a ratification link, a Loki page. Whatever the link carried
 * must still be here after the sign-in round trip and after /join — a person
 * who pressed a button about a specific thing must never arrive at a blank
 * form that has forgotten it.
 */
const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProposePage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const draft = draftFromQuery(q);
  const query = rawQueryString(q);
  const here = query ? `/propose?${query}` : "/propose";
  // `org` names the group to propose in (a group's own page, a proposed place's ranked vote);
  // without it, or for a slug Solon does not hold, the form is Solon's own organization's.
  const asked = one(q.org).slice(0, 100);
  const primary = await primaryOrg();
  const org = (asked ? await orgBySlug(asked) : null) ?? primary;
  const isPrimary = Boolean(org && primary && org.id === primary.id);
  const session = await auth();
  const member = session?.actorId && org ? await memberForActor(session.actorId, org.id) : null;

  if (!org) {
    return (
      <Shell>
        <p className="text-sm text-fg-secondary">
          There is no organization here yet, so there is nothing to suggest changes to.
        </p>
      </Shell>
    );
  }

  if (!member) {
    return (
      <Shell>
        {draft?.title && (
          // The link carried a suggestion; it survives sign-in and joining, and
          // the page used not to say so. A person who pressed "Govern it with
          // Solon" saw a blank gate and could not tell their words were kept.
          <div
            className="mb-6 rounded-surface border border-default bg-surface-base p-4"
            role="status"
          >
            <p className="kicker">Your suggestion</p>
            <p className="mt-2 text-base font-medium text-fg-primary">{draft.title}</p>
            <p className="mt-2 text-sm text-fg-secondary">
              It is kept. The form opens with it filled in once you are a member.
            </p>
          </div>
        )}
        <p className="text-sm leading-relaxed text-fg-secondary">
          Only members can make a suggestion, so everyone can see who asked for what. You are not a
          member of {org.name} yet.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {!isPrimary ? (
            // A group's members are its own: joining Solon's organization would not let them in.
            <Link href={`/orgs/${org.slug}`} className="btn-primary">
              See {org.name} and how to join
            </Link>
          ) : session?.actorId || !authEnabled ? (
            <Link href={`/join?next=${encodeURIComponent(here)}`} className="btn-primary">
              Become a member
            </Link>
          ) : (
            <EntryLinks from={here} />
          )}
          <Link
            href="/proposals"
            className="text-sm text-fg-secondary transition-colors hover:text-fg-primary"
          >
            See what is being decided →
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <FileProposal
        orgSlug={org.slug}
        humansOnlyCategories={org.humansOnlyCategories}
        memberAddress={member.bitcoinAddress}
        initial={draft}
      />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <PageLayout
      kicker="Decisions"
      title="Suggest something"
      description="Write down what you would like to change and why. It is saved as a draft; members vote once someone starts the vote."
    >
      <div className="max-w-2xl">{children}</div>
    </PageLayout>
  );
}
