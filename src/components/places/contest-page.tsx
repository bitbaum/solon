import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import { cite } from "@/lib/i18n/config-catalog";
import type { ContestSideView, ContestView } from "@/lib/places/contest-view";
import type { ContestQuote } from "@/lib/places/contested";
import QuotedWords, { actKey } from "@/components/law/quoted-words";
import type { BudgetsTranslator } from "@/components/budgets/translator";
import type { MoneyDisplay } from "@/lib/budgets/format";
import type { BudgetSummary } from "@/lib/budgets/summary";
import ContestMoney from "./contest-money";
import ContestStatistics from "./contest-statistics";
import { PlaceTrail } from "./place-head";
import ShareButton from "./share-button";
import type { PlacesTranslator } from "./translator";

interface ContestPageProps {
  view: ContestView;
  /** Solon's id of each act a provision cites, by `authority:scheme:value`, when the register holds it. */
  actIds: ReadonlyMap<string, string>;
  locale: string;
  /** Each side's budget, when Solon holds one. */
  money: readonly { side: ContestSideView; summary: BudgetSummary | null }[];
  /** Each side's list of series and gaps, where one is held. */
  statistics: readonly { side: ContestSideView; href: string | null }[];
  /** How money is shown to the reader. */
  display: MoneyDisplay;
  t: PlacesTranslator;
  tb: BudgetsTranslator;
}

type QuoteLabels = Parameters<typeof QuotedWords>[0]["labels"];

/** Words a role, a zone or a description rests on, in the shape of every quotation. */
function Quoted({
  quote,
  locale,
  labels,
}: {
  quote: ContestQuote;
  locale: string;
  labels: QuoteLabels;
}) {
  return (
    <QuotedWords
      label={cite(quote.label, locale)}
      quote={quote.quote}
      translator={quote.translator}
      actId={null}
      locale={locale}
      labels={labels}
    />
  );
}

function SideCard({
  side,
  locale,
  labels,
  t,
}: {
  side: ContestSideView;
  locale: string;
  labels: QuoteLabels;
  t: PlacesTranslator;
}) {
  return (
    <li className="min-w-0 space-y-2 rounded-surface border border-default bg-surface-base p-5">
      <p className="text-sm text-fg-tertiary">{t(`contested.role.${side.role}`)}</p>
      <p className="text-lg font-semibold text-fg-primary">
        {side.href ? (
          <Link href={side.href} className="hover:underline">
            {side.name}
          </Link>
        ) : (
          side.name
        )}
      </p>
      {side.zones.length > 0 && (
        <p className="text-sm text-fg-secondary">
          {t("contested.forZones", { zones: side.zones.map((z) => z.name).join(", ") })}
        </p>
      )}
      {side.listsHref && (
        <Link
          href={side.listsHref}
          className="inline-block text-sm font-semibold text-fg-primary hover:underline"
        >
          {t("contested.listsPlaces", { side: side.name })} →
        </Link>
      )}
      {side.basis.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-fg-primary">
            {t("contested.basisTitle")}
          </summary>
          <div className="mt-3 space-y-4">
            {side.basis.map((q) => (
              <Quoted key={q.label} quote={q} locale={locale} labels={labels} />
            ))}
          </div>
        </details>
      )}
      {side.lawAuthority ? (
        <Link
          href={`/law/place/${side.lawAuthority}`}
          className="inline-block text-sm font-semibold text-fg-primary hover:underline"
        >
          {t("contested.readLaw", { side: side.name })} →
        </Link>
      ) : (
        <p className="text-sm text-fg-secondary">
          {t("contested.lawNotHeld", { side: side.name })}
        </p>
      )}
    </li>
  );
}

/**
 * A claimed place, question by question: who governs it and who claims it, then
 * for each question the same for every place, each side's own words beside the
 * other's, in a fixed order (the side that governs, then the claimant). A side
 * with nothing read says so. Solon's words only frame; the rest is quotation.
 */
export default function ContestPage({
  view,
  actIds,
  money,
  statistics,
  display,
  locale,
  t,
  tb,
}: ContestPageProps) {
  const quoteLabels = {
    translation: t("contested.translation"),
    read: (date: string) => t("contested.read", { date }),
    translatedBy: (translator: string) => t("contested.translatedBy", { translator }),
    proposeChange: t("contested.proposeChange"),
  };
  return (
    <PageLayout
      title={t("contested.title", { place: view.name })}
      kicker={t("contested.kicker")}
      description={
        // Where the sources say who governs which part, the page says so instead of the plain claim.
        view.area
          ? t("contested.introArea", { place: view.name, claimants: view.claimant.name })
          : view.layered
            ? t("contested.introLayered", { place: view.name })
            : t("contested.intro", { place: view.name, claimant: view.claimant.name })
      }
    >
      <div className="max-w-5xl space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PlaceTrail above={[]} t={t} />
          <ShareButton title={view.name} />
        </div>

        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          {view.sides.map((side) => (
            <SideCard key={side.key} side={side} locale={locale} labels={quoteLabels} t={t} />
          ))}
        </ul>

        {view.zones.length > 0 && (
          <section
            aria-labelledby="contest-zones"
            className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <h2 id="contest-zones" className="mb-1 font-semibold text-fg-primary">
              {t("contested.zonesTitle")}
            </h2>
            <p className="mb-4 text-sm text-fg-secondary">{t("contested.zonesIntro")}</p>
            <div className="space-y-5">
              {view.zones.map((zone) => (
                <div key={zone.key} className="min-w-0 space-y-2">
                  <h3 className="text-sm font-semibold text-fg-primary">{zone.name}</h3>
                  <Quoted quote={zone.definition} locale={locale} labels={quoteLabels} />
                </div>
              ))}
            </div>
          </section>
        )}

        {view.described.length > 0 && (
          <section
            aria-labelledby="contest-described"
            className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <h2 id="contest-described" className="mb-1 font-semibold text-fg-primary">
              {t("contested.describedTitle")}
            </h2>
            <p className="mb-4 text-sm text-fg-secondary">{t("contested.describedIntro")}</p>
            <div className="space-y-5">
              {view.described.map((d) => (
                <Quoted key={d.label} quote={d} locale={locale} labels={quoteLabels} />
              ))}
            </div>
          </section>
        )}

        <p className="text-sm text-fg-secondary">
          {t("contested.progress", { compared: view.compared, topics: view.topics })}
        </p>

        {view.rows.map((row) => (
          <section
            key={row.key}
            aria-labelledby={`topic-${row.key}`}
            className="rounded-surface border border-default bg-surface-base"
          >
            <div className="border-b border-default p-5 sm:p-6">
              <h2 id={`topic-${row.key}`} className="font-semibold text-fg-primary">
                {row.label}
              </h2>
              <p className="mt-1 text-sm text-fg-secondary">{row.question}</p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] divide-y divide-default md:grid-cols-2 md:divide-x md:divide-y-0">
              {row.cells.map((cell) => {
                const side = view.sides.find((s) => s.key === cell.side)!;
                return (
                  <div key={cell.side} className="min-w-0 space-y-4 p-5 sm:p-6">
                    <h3 className="text-sm font-semibold text-fg-secondary">{side.name}</h3>
                    {cell.provisions.length > 0 ? (
                      cell.provisions.map((p) => (
                        <QuotedWords
                          key={p.label}
                          label={cite(p.label, locale)}
                          quote={p.quote}
                          provision={p.provision}
                          translator={p.translator}
                          actId={p.act ? (actIds.get(actKey(p.act)) ?? null) : null}
                          locale={locale}
                          labels={quoteLabels}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-fg-secondary">
                        {t("contested.gap", { side: side.name })}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {view.scenarios.map((scenario) => (
          <section
            key={scenario.key}
            aria-labelledby={`scenario-${scenario.key}`}
            className="rounded-surface border border-dashed border-default bg-surface-base"
          >
            <div className="space-y-2 border-b border-default p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-fg-secondary">
                {t("contested.scenario.tag")}
              </p>
              <h2 id={`scenario-${scenario.key}`} className="font-semibold text-fg-primary">
                {scenario.name}
              </h2>
              <p className="text-sm font-semibold text-fg-primary">
                {t("contested.scenario.notClaimed")}
              </p>
              <p className="text-sm text-fg-secondary">{scenario.status}</p>
            </div>
            <div className="space-y-5 border-b border-default p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-fg-secondary">
                {t("contested.scenario.basisTitle")}
              </h3>
              {scenario.basis.map((b) => (
                <Quoted key={b.label} quote={b} locale={locale} labels={quoteLabels} />
              ))}
            </div>
            <div className="divide-y divide-default">
              {scenario.rows.map((row) => (
                <div key={row.key} className="min-w-0 space-y-4 p-5 sm:p-6">
                  <div>
                    <h3 className="text-sm font-semibold text-fg-primary">{row.label}</h3>
                    <p className="mt-1 text-sm text-fg-secondary">{row.question}</p>
                  </div>
                  {row.provisions.length > 0 ? (
                    row.provisions.map((p) => (
                      <QuotedWords
                        key={p.label}
                        label={cite(p.label, locale)}
                        quote={p.quote}
                        provision={p.provision}
                        translator={p.translator}
                        actId={p.act ? (actIds.get(actKey(p.act)) ?? null) : null}
                        locale={locale}
                        labels={quoteLabels}
                      />
                    ))
                  ) : (
                    <p className="text-sm text-fg-secondary">{t("contested.scenario.gap")}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <ContestMoney sides={money} display={display} t={t} tb={tb} />

        <ContestStatistics sides={statistics} t={t} />

        <section
          aria-labelledby="contest-act"
          className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
        >
          <h2 id="contest-act" className="mb-1 font-semibold text-fg-primary">
            {t("contested.actTitle")}
          </h2>
          <p className="mb-4 text-sm text-fg-secondary">
            {t("contested.actIntro", { place: view.name })}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {view.sides.flatMap((side, i) =>
              side.lawAuthority
                ? [
                    <Link
                      key={side.key}
                      href={`/law/place/${side.lawAuthority}`}
                      className={i === 0 ? "btn-primary min-h-11" : "btn-secondary min-h-11"}
                    >
                      {t("contested.proposeLaw", { side: side.name })}
                    </Link>,
                  ]
                : [],
            )}
          </div>
        </section>

        <details className="rounded-surface border border-default bg-surface-base p-5 text-sm sm:p-6">
          <summary className="cursor-pointer font-semibold text-fg-primary">
            {t("contested.methodTitle")}
          </summary>
          <div className="mt-4 space-y-3 text-fg-secondary">
            {view.open && <p>{view.open}</p>}
            <p>{t("contested.method")}</p>
            <Link href="/places/contested" className="inline-block text-fg-primary hover:underline">
              {t("contested.all")} →
            </Link>
          </div>
        </details>
      </div>
    </PageLayout>
  );
}
