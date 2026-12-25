import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import type { Range } from "@bitbaum/searchkit";
import type { ProvisionHit } from "@/lib/law/search";
import type { PlaceNode } from "@/lib/law/places";
import type { ActSearchHit } from "@/lib/law/register/coverage";
import { getLocale } from "next-intl/server";
import { db } from "@/lib/db/client";
import { translatedTitles } from "@/lib/law/translate";
import ActRow from "./act-row";
import LawPlaces from "./law-places";
import type { LawTranslator } from "./coverage-report";
import Excerpt from "./excerpt";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";

interface LawIndexProps {
  query: string;
  authority: string;
  /** Where the search form submits, in the reader's language. */
  searchAction: string;
  /** Acts whose title matches; null before anything is searched. */
  hits: (ActSearchHit & { marks?: Range[] })[] | null;
  /** Provisions whose text matches. */
  textHits: ProvisionHit[];
  /** What was probably meant, when nothing matched. */
  suggestion: string | null;
  places: PlaceNode[];
  /** The day the law was last read from its publishers, yyyy-mm-dd. */
  readOn: string | null;
  t: LawTranslator;
}

const listClass = "divide-y divide-default rounded-surface border border-default bg-surface-base";

/**
 * Finding the law. One search box over titles and over the text of every act,
 * and below it the places, so someone who does not know a word of the law can
 * still start from where they live: the Confederation, their canton, their commune.
 */
export default async function LawIndex({
  query,
  authority,
  searchAction,
  hits,
  textHits,
  suggestion,
  places,
  readOn,
  t,
}: LawIndexProps) {
  const names = await readerAuthorityNames();
  // Titles in the reader's language where Solon holds a translation; the authentic title stays beneath.
  const titles = await translatedTitles(db, hits ?? [], await getLocale());
  const searched = hits !== null;
  const nothing = searched && hits.length === 0 && textHits.length === 0;
  const where = authority ? authorityName(names, authority) : null;
  return (
    <PageLayout title={t("index.title")} kicker={t("index.kicker")}>
      <div className="max-w-3xl space-y-10">
        <p className="text-fg-secondary">{t("index.intro")}</p>

        <form action={searchAction} method="get" role="search" className="space-y-3">
          <label htmlFor="law-q" className="block font-medium text-fg-primary">
            {t("index.searchLabel")}
          </label>
          <input
            id="law-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={t("index.searchPlaceholder")}
            className="field"
            autoComplete="off"
          />
          {authority && <input type="hidden" name="authority" value={authority} />}
          <button type="submit" className="btn-primary min-h-11">
            {t("index.searchButton")}
          </button>
          {where && (
            <p className="text-sm text-fg-secondary">
              {t("index.onlyIn", { place: where })}{" "}
              <Link
                href={query ? `/law?q=${encodeURIComponent(query)}` : "/law"}
                className="underline"
              >
                {t("index.anyAuthority")}
              </Link>
            </p>
          )}
        </form>

        {!searched && (
          <p className="flex flex-wrap items-center gap-2 text-sm text-fg-secondary">
            {t("index.examplesTitle")}
            {(["one", "two", "three"] as const).map((key) => (
              <Link
                key={key}
                href={`/law?q=${encodeURIComponent(t(`index.examples.${key}`))}`}
                className="inline-flex min-h-11 items-center rounded-pill border border-default bg-surface-base px-4 text-fg-primary hover:bg-surface-raised"
              >
                {t(`index.examples.${key}`)}
              </Link>
            ))}
          </p>
        )}

        {searched && (
          <div aria-live="polite" className="space-y-8">
            {nothing && (
              <div className="space-y-2">
                <h2 className="font-semibold text-fg-primary">{t("index.noHits")}</h2>
                {suggestion && (
                  <p className="text-fg-secondary">
                    {t("index.didYouMean")}{" "}
                    <Link
                      href={`/law?q=${encodeURIComponent(suggestion)}${authority ? `&authority=${authority}` : ""}`}
                      className="font-medium text-fg-primary underline"
                    >
                      {suggestion}
                    </Link>
                  </p>
                )}
                <p className="text-fg-secondary">
                  <Link href="/law/ask" className="underline">
                    {t("index.askLink")}
                  </Link>
                </p>
              </div>
            )}
            {hits.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-semibold text-fg-primary">
                  {t("index.titleHits", { count: hits.length })}
                </h2>
                <ul className={listClass}>
                  {hits.map((hit) => (
                    <ActRow key={hit.id} hit={hit} translatedTitle={titles.get(hit.id)} t={t} />
                  ))}
                </ul>
              </section>
            )}
            {textHits.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-semibold text-fg-primary">{t("index.textHits")}</h2>
                <ul className={listClass}>
                  {textHits.map((hit) => (
                    <li key={`${hit.actId}#${hit.path}`} className="px-5 py-3">
                      <Link
                        href={`/law/${hit.actId}?at=${encodeURIComponent(hit.path)}`}
                        className="font-medium text-fg-primary hover:underline"
                      >
                        {hit.title ?? hit.systematicNumber ?? hit.actId}
                        {hit.heading ? ` · ${hit.heading}` : ""}
                      </Link>
                      <span className="mt-1 block text-sm text-fg-secondary">
                        <Excerpt text={hit.excerpt} />
                      </span>
                      <span className="mt-1 block text-sm text-fg-tertiary">
                        {[authorityName(names, hit.authority), hit.systematicNumber]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <LawPlaces places={places} t={t} />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link href="/law/ask" className="btn-secondary min-h-11">
            {t("index.askLink")}
          </Link>
          <Link href="/law/errors" className="text-fg-secondary underline">
            {t("index.errorsLink")}
          </Link>
          <Link href="/law/coverage" className="text-fg-secondary underline">
            {t("index.coverageLink")}
          </Link>
          {readOn && (
            <span className="text-fg-tertiary">{t("index.readOn", { date: readOn })}</span>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
