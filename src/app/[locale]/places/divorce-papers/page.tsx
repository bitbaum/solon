import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { proposalBySlug } from "@/lib/config/world/proposals";
import { CLAUSES } from "@/lib/config/world/settlements";

type Params = Promise<{ locale: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

export const metadata = {
  title: "The divorce papers — Solon",
  description:
    "What a peaceful separation has to settle, clause by clause, and how real cases settled each one.",
};

/**
 * The divorce papers (design 2026-12-peaceful-change.md §5 E): the questions
 * a separation must answer before its vote, each beside the cases that
 * answered it. Opened from a proposal's page, it names that proposal and
 * offers its group the next step: a draft of its own, decided clause by clause.
 */
export default async function DivorcePapersPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const q = (await searchParams).proposal;
  const proposal = proposalBySlug(String(Array.isArray(q) ? q[0] : (q ?? "")).slice(0, 60));

  return (
    <PageLayout
      kicker={proposal ? proposal.name : "Places"}
      title="The divorce papers"
      description={`Every separation that stayed peaceful settled the same ${CLAUSES.length} questions, usually before the vote. Here they are, each beside the cases that answered it.`}
    >
      <div className="mt-10 space-y-12">
        <nav
          aria-label="Clauses"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 whitespace-nowrap"
        >
          {CLAUSES.map((c, i) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="shrink-0 rounded-pill border border-default px-3 py-1 text-sm text-fg-secondary hover:bg-surface-hover"
            >
              {i + 1}. {c.title}
            </a>
          ))}
        </nav>

        <ol className="space-y-12">
          {CLAUSES.map((c, i) => (
            <li key={c.id} id={c.id} className="scroll-mt-24 space-y-4">
              <h2 className="headline text-2xl text-fg-primary">
                <span className="text-fg-tertiary">{i + 1}.</span> {c.title}
              </h2>
              <p className="max-w-3xl text-lg text-fg-primary">{c.question}</p>
              <ul className="grid gap-3 md:grid-cols-2">
                {c.precedents.map((p) => (
                  <li
                    key={p.case}
                    className="flex flex-col gap-2 rounded-surface border border-default p-4"
                  >
                    <span className="font-semibold text-fg-primary">{p.case}</span>
                    <span className="text-sm text-fg-secondary">{p.how}</span>
                    <a
                      href={p.source.url}
                      className="mt-auto text-xs text-fg-tertiary underline"
                      rel="noopener"
                      target="_blank"
                    >
                      {p.source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <section
          aria-labelledby="draft"
          className="max-w-3xl space-y-3 rounded-surface border border-default p-6"
        >
          <h2 id="draft" className="headline text-xl text-fg-primary">
            {proposal ? `Draft the papers for ${proposal.name}` : "Draft the papers for a place"}
          </h2>
          <p className="text-base text-fg-secondary">
            A group on Solon can write its own answer to each question as a proposal, and its
            members vote on them one clause at a time. Answers written before a vote make the vote
            something both sides can agree to hold.
          </p>
          <Link
            href={proposal ? `/places/proposed/${proposal.slug}#groups` : "/places/proposed"}
            className="btn-primary"
          >
            {proposal ? `See the groups working for ${proposal.name}` : "Choose a proposed place"}
          </Link>
        </section>
      </div>
    </PageLayout>
  );
}
