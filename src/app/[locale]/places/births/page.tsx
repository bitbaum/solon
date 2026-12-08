import { setRequestLocale } from "next-intl/server";
import { StatTiles } from "@bitbaum/chartkit/react";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { BIRTHS, birthsTable, type Birth, type Violence } from "@/lib/config/world/births";
import { placeRef } from "@/lib/config/world/proposals";
import { byIdentifierHref } from "@/lib/places/place-href";

type Params = Promise<{ locale: string }>;

export const metadata = {
  title: "How states are born — Solon",
  description:
    "Every state born since 1990: how it came about, whether the state it left agreed, and whether people died.",
};

const VIOLENCE_LABEL: Record<Violence, string> = {
  none: "No one killed",
  deaths: "A few dozen killed",
  war: "War",
};

const HOW_LABEL: Record<Birth["how"], string> = {
  vote: "By referendum",
  act: "By an act of parliament",
  treaty: "By treaty",
  agreement: "By agreement",
  declaration: "By declaration",
  arbitration: "By arbitration",
  occupation: "By occupation",
  war: "By war",
};

const year = (d: string) => d.slice(0, 4);

/**
 * How states were born (design 2026-12-peaceful-change.md §5 C): the evidence
 * for the question "when does a separation stay peaceful?". The register is
 * `src/lib/config/world/births.ts`; this page only counts and lists it.
 */
export default async function BirthsPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = birthsTable();
  const peaceful = BIRTHS.filter((b) => b.violence === "none").length;
  const agreed = BIRTHS.filter((b) => b.parentAgreed);
  const agreedPeaceful = agreed.filter((b) => b.violence === "none").length;
  const refused = BIRTHS.length - agreed.length;
  const refusedDied = refused - t.refused[0]!.length;

  return (
    <PageLayout
      kicker="Places"
      title="How states are born"
      description={`${BIRTHS.length} states have come into being since 1990. Here is how each one did it, whether the state it left agreed, and whether people died.`}
    >
      <div className="mt-10 space-y-12">
        <div>
          <StatTiles
            caption="States born since 1990"
            tiles={[
              { label: "states born since 1990", value: BIRTHS.length },
              { label: "with no one killed", value: peaceful },
              { label: "where the state they left agreed", value: agreed.length },
              {
                label: "of those, with no one killed",
                value: `${agreedPeaceful} of ${agreed.length}`,
              },
            ]}
          />
        </div>

        <section aria-labelledby="table" className="space-y-4">
          <h2 id="table" className="headline text-2xl text-fg-primary">
            Agreement, and what followed
          </h2>
          <p className="max-w-3xl text-base text-fg-secondary">
            Where the state that was left refused, {refusedDied} of {refused} births cost lives.
            Where it agreed, {agreedPeaceful} of {agreed.length} happened with no one killed. Most
            of the wars in that row came before the agreement, which ended them (Namibia, Eritrea,
            Timor-Leste, South Sudan), or were fought over lines inside the new state (Moldova,
            Armenia, Azerbaijan, Tajikistan). Agreement is not a guarantee; it is the route on which
            the dying stops.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] table-fixed border-collapse text-sm">
              <thead>
                <tr className="border-b border-default text-left text-fg-tertiary">
                  <th className="w-32 py-2 pr-4 font-medium">The state they left</th>
                  {(["none", "deaths", "war"] as const).map((v) => (
                    <th key={v} className="py-2 pr-4 font-medium">
                      {VIOLENCE_LABEL[v]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Agreed", t.agreed],
                    ["Refused", t.refused],
                  ] as const
                ).map(([label, cells]) => (
                  <tr key={label} className="border-b border-subtle align-top">
                    <th scope="row" className="py-3 pr-4 text-left font-semibold text-fg-primary">
                      {label}
                    </th>
                    {cells.map((c, i) => (
                      <td key={i} className="py-3 pr-4 text-fg-secondary">
                        <span className="block text-lg font-semibold text-fg-primary">
                          {c.length}
                        </span>
                        {c.map((b) => b.state).join(", ")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="all" className="space-y-4">
          <h2 id="all" className="headline text-2xl text-fg-primary">
            Every state, one by one
          </h2>
          <ol className="divide-y divide-subtle border-y border-subtle">
            {BIRTHS.map((b) => {
              const r = placeRef(b.place);
              return (
                <li key={b.place} className="grid gap-1 py-4 sm:grid-cols-[6rem_1fr]">
                  <span className="font-mono text-sm text-fg-tertiary">{year(b.born)}</span>
                  <div className="min-w-0 space-y-1">
                    <p className="text-base text-fg-primary">
                      <Link
                        href={byIdentifierHref(r.scheme, r.value)}
                        className="font-semibold hover:underline"
                      >
                        {b.state}
                      </Link>
                      <span className="text-fg-secondary"> from {b.from}</span>
                    </p>
                    <p className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-pill border border-default px-2 py-0.5 text-fg-secondary">
                        {HOW_LABEL[b.how]}
                      </span>
                      <span className="rounded-pill border border-default px-2 py-0.5 text-fg-secondary">
                        {b.parentAgreed ? "The state it left agreed" : "The state it left refused"}
                      </span>
                      <span className="rounded-pill border border-default px-2 py-0.5 text-fg-secondary">
                        {VIOLENCE_LABEL[b.violence]}
                      </span>
                      {b.referendum && (
                        <span className="rounded-pill border border-default px-2 py-0.5 text-fg-secondary">
                          {b.referendum.turnout
                            ? `${b.referendum.yes}% yes, ${b.referendum.turnout}% turnout`
                            : `${b.referendum.yes}% yes`}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-fg-secondary">{b.note}</p>
                    <a
                      href={b.source.url}
                      className="text-xs text-fg-tertiary underline"
                      rel="noopener"
                      target="_blank"
                    >
                      {b.source.title}
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="method" className="max-w-3xl space-y-3 text-sm text-fg-secondary">
          <h2 id="method" className="headline text-xl text-fg-primary">
            How this is coded
          </h2>
          <p>
            Each state is coded by hand from the page it links to. &ldquo;Agreed&rdquo; means the
            state that was left consented at or before the birth, by treaty, act, agreement or by
            dissolving itself. Violence counts deaths in fighting tied to the birth, in the years
            around it; it says nothing about who was right. A referendum result is shown only where
            the source states it plainly. Mergers, such as Germany in 1990, and the successors that
            kept a seat, such as Russia, are not births.
          </p>
          <p>
            The question this answers is the one Solon exists for: borders move, and whether people
            die when they do depends on whether there is a way to agree.{" "}
            <Link href="/places/proposed" className="text-fg-primary underline">
              See the places proposing to change today
            </Link>
            .
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
