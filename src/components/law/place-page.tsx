import { LawChat } from "@/components/law/law-chat";
import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import { PLACE_ACTS_PER_PAGE, chainOf } from "@/lib/law/places";
import type { ActSearchHit } from "@/lib/law/register/coverage";
import { getLocale } from "next-intl/server";
import { db } from "@/lib/db/client";
import { translatedTitles } from "@/lib/law/translate";
import { getTranslations } from "next-intl/server";
import { listAdoptions } from "@/lib/law/adopt/store";
import ActRow from "./act-row";
import AdoptionList from "./adoption-list";
import ProgrammeList from "./programme-list";
import { listProgrammes } from "@/lib/law/programme/store";
import { authorityOf } from "@/lib/law/places";
import type { LawTranslator } from "./coverage-report";
import PlaceTrail from "./place-trail";
import PlaceBodies from "@/components/places/place-bodies";
import { bodiesOfAuthority } from "@/lib/config/bodies";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";

interface PlacePageProps {
  authority: string;
  title: string;
  page: number;
  total: number;
  acts: ActSearchHit[];
  action: string;
  t: LawTranslator;
}

/** Every law of one place, filterable by a word of its title, with the places above it whose law applies here too. */
export default async function PlacePage({
  authority,
  title,
  page,
  total,
  acts,
  action,
  t,
}: PlacePageProps) {
  const names = await readerAuthorityNames();
  // Titles in the reader's language where Solon holds a translation; the authentic title stays beneath.
  const titles = await translatedTitles(db, acts, await getLocale());
  const name = authorityName(names, authority);
  const above = chainOf(authority).slice(1);
  const pages = Math.max(1, Math.ceil(total / PLACE_ACTS_PER_PAGE));
  // Drafts proposed for this place that take another place's law as their model.
  const adoptions = await listAdoptions(db, { forAuthority: authority, limit: 20 }).catch(() => []);
  const adopt = await getTranslations("Adopt.list");
  // Reform programmes for this place; a collection of model texts is no place to reform.
  const reformable = !authorityOf(authority)?.models;
  const programmes = reformable
    ? await listProgrammes(db, { authority, limit: 20 }).catch(() => [])
    : [];
  const reform = await getTranslations("Reform.list");
  // Who decides here: null for an authority that speaks for no single place.
  const bodies = bodiesOfAuthority(authority);
  const bodiesText = await getTranslations("Bodies");
  const locale = await getLocale();
  const href = (n: number) =>
    `/law/place/${authority}?${new URLSearchParams({ ...(title ? { q: title } : {}), page: String(n) })}`;
  return (
    <PageLayout title={t("place.title", { place: name })} kicker={t("index.kicker")}>
      <div className="max-w-3xl space-y-8">
        <PlaceTrail authority={authority} t={t} />

        {above.length > 0 && (
          <p className="text-fg-secondary">
            {t("place.alsoApplies")}{" "}
            {above.map((a, i) => (
              <span key={a.key}>
                {i > 0 && " · "}
                <Link
                  href={`/law/place/${a.key}`}
                  className="font-medium text-fg-primary underline"
                >
                  {authorityName(names, a.key)}
                </Link>
              </span>
            ))}
          </p>
        )}

        {/* Ask this place anything: its own law and every law above it, typed or spoken. */}
        <LawChat
          scope={{ place: name, authorities: [authority, ...above.map((a) => a.key)].slice(0, 8) }}
          title={t("place.askTitle", { place: name })}
          placeholder={t("place.askPlaceholder")}
          storeKey={`solon-law-place:${authority}`}
          starters={[
            t("place.askStarters.one"),
            t("place.askStarters.two"),
            t("place.askStarters.three"),
          ]}
        />

        <form action={action} method="get" role="search" className="space-y-3">
          <label htmlFor="place-q" className="block font-medium text-fg-primary">
            {t("place.filterLabel")}
          </label>
          <input
            id="place-q"
            name="q"
            type="search"
            defaultValue={title}
            placeholder={t("place.filterPlaceholder")}
            className="field"
            autoComplete="off"
          />
          <button type="submit" className="btn-primary min-h-11">
            {t("index.searchButton")}
          </button>
        </form>

        <section className="space-y-3" aria-live="polite">
          <h2 className="font-semibold text-fg-primary">
            {total === 0 ? t("place.empty") : t("index.hits", { count: total })}
          </h2>
          {acts.length > 0 && (
            <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
              {acts.map((hit) => (
                <ActRow key={hit.id} hit={hit} translatedTitle={titles.get(hit.id)} t={t} />
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav className="flex items-center justify-between text-sm" aria-label={t("act.pages")}>
              {page > 1 ? (
                <Link href={href(page - 1)} className="underline">
                  {t("act.previous")}
                </Link>
              ) : (
                <span />
              )}
              <span className="text-fg-tertiary">{t("act.pageOf", { page, pages })}</span>
              {page < pages ? (
                <Link href={href(page + 1)} className="underline">
                  {t("act.next")}
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>

        {bodies && (
          <PlaceBodies place={name} bodies={bodies} locale={locale} t={bodiesText} sayWhenNone />
        )}

        {adoptions.length > 0 && (
          <section className="space-y-3" aria-labelledby="modelled">
            <h2 id="modelled" className="font-semibold text-fg-primary">
              {adopt("hereTitle")}
            </h2>
            <AdoptionList adoptions={adoptions} by="place" />
            <p className="text-sm text-fg-tertiary">{adopt("hereNote")}</p>
          </section>
        )}

        {reformable && (
          <section className="space-y-3" aria-labelledby="reforms">
            <h2 id="reforms" className="font-semibold text-fg-primary">
              {reform("hereTitle")}
            </h2>
            {programmes.length > 0 ? (
              <>
                <ProgrammeList programmes={programmes} />
                <p className="text-sm text-fg-tertiary">{reform("hereNote")}</p>
              </>
            ) : (
              <p className="text-fg-secondary">{reform("hereNone", { place: name })}</p>
            )}
            <Link
              href={`/law/programmes/new?for=${authority}`}
              className="btn-secondary min-h-12 w-full sm:w-auto"
            >
              {reform("start")}
            </Link>
          </section>
        )}

        <p className="text-sm">
          <Link href="/law" className="text-fg-secondary underline">
            {t("act.back")}
          </Link>
        </p>
      </div>
    </PageLayout>
  );
}
