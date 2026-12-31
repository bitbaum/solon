import type { PlacesTranslator } from "./translator";

import { Link } from "@/i18n/navigation";
import ProfileFrame from "./profile-frame";
import { LawChat } from "@/components/law/law-chat";
import { compareHref } from "@/lib/places/compare-view";
import type { PlaceLaw } from "@/lib/law/place-law";
import type { PlaceLink, PlaceView } from "@/lib/places/place-view";
import type { Located } from "@/lib/places/paths";
import ActionList from "./action-list";
import CalendarButton from "./calendar-button";
import BudgetLinkCard, { type BudgetLink } from "@/components/budgets/budget-link-card";
import ContestNote, { type ContestNoteProps } from "./contest-note";
import CountryProfile from "./country-profile";
import type { WorldProfileView } from "@/lib/places/world-profile";
import { PlaceLawCard } from "./place-head";
import PlaceFigures from "./place-figures";
import { PlaceRecentChanges, PlaceRoutes, routesAlong } from "./place-change";
import type { RecentChange } from "@/lib/law/recent";
import type { Locale } from "@/i18n/routing";
import type { ProfileFigureView } from "@/lib/places/profile-figures";
import PlaceParts from "./place-parts";
import PlaceGlance from "./place-glance";
import Disclosure from "@/components/ui/disclosure";
import MyPlaceButton from "./my-place-button";
import SourceList from "./source-list";
import { WORLD_PACK } from "@/lib/config/places/countries/world";
import { placeHref } from "@/lib/places/place-href";

interface PlaceProfileProps {
  view: PlaceView & Located;
  /** The law that applies here, nearest first. */
  law: readonly PlaceLaw[];
  /** Where the tax map of this place's country opens. */
  taxHref: string;
  /** When the world list says another state claims the place's country: who, and its comparison. */
  contest?: ContestNoteProps | null;
  /** What each authority that claims the place offers its people, side by side. */
  serving?: React.ReactNode;
  /** The way into the country's public budget, on a country's own page when Solon holds one. */
  budget?: BudgetLink | null;
  /** A country's profile, on the country's own page. */
  profile?: WorldProfileView | null;
  /** The top of the page: its photograph, name, headline facts and main action. */
  hero: React.ReactNode;
  /** Its figures, where it has any (config: PROFILE_FIGURES). */
  figures?: readonly ProfileFigureView[];
  /** The page that lists every series held for it, and what is missing. */
  statisticsHref?: string | null;
  /** What changed in its law over the past year. */
  recent?: { total: number; changes: readonly RecentChange[] } | null;
  /** Its own figures among its peers and how it voted, where it has any. */
  local?: React.ReactNode;
  /** Who is organising here: the groups founded for it, and the way to start one. */
  people?: React.ReactNode;
  /** Proposals for this place to govern itself differently, each opening its page. */
  proposals?: React.ReactNode;
  /** "And before that?": who governed this land, and how each period ended. */
  history?: React.ReactNode;
  /** What a person can get done here: a case in Causius, the law chat, organising. */
  needs?: React.ReactNode;
  /** What people here most often need from the authorities, office by office. */
  tasks?: React.ReactNode;
  /** Who decides here: the place's bodies, each with its own website. */
  bodies?: React.ReactNode;
  /** Who runs the place: its departments and offices. */
  administration?: React.ReactNode;
  /** Who a person can pay here: the funds of this place and the places it lies in. */
  funds?: React.ReactNode;
  locale?: Locale;
  t: PlacesTranslator;
}

function PlaceName({ place }: { place: PlaceLink }) {
  return place.canonicalPath ? (
    <Link href={placeHref(place.canonicalPath)} className="text-fg-primary hover:underline">
      {place.name}
    </Link>
  ) : (
    <span className="text-fg-primary">{place.name}</span>
  );
}

/**
 * One place, at any level — a country, a canton, a commune, a quarter — on a
 * page of its own that can be shared. Read top-down: where it sits, the law
 * a place in four numbers, the law that applies there and what changed in
 * it, the figures, then the reference parts folded to a row each: how its law
 * is changed, the places inside it, tax (a summary; the calculator is its own
 * page), what a resident can do, and the record behind it all. Every word of structure comes from the pack;
 * nothing here knows a country.
 */
export default function PlaceProfile({
  view,
  law,
  taxHref,
  contest = null,
  serving = null,
  budget = null,
  profile = null,
  hero,
  figures = [],
  statisticsHref = null,
  recent = null,
  local = null,
  people = null,
  proposals = null,
  history = null,
  needs = null,
  tasks = null,
  bodies = null,
  administration = null,
  funds = null,
  locale = "en",
  t,
}: PlaceProfileProps) {
  const row = (label: string, value: React.ReactNode, key = label) => (
    <div key={key} className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="text-fg-secondary">{label}</dt>
      <dd className="text-fg-primary sm:text-right">{value}</dd>
    </div>
  );

  return (
    <ProfileFrame
      hero={hero}
      glance={
        <PlaceGlance
          counts={{
            law,
            changed: recent?.total ?? 0,
            places: view.parts.reduce((sum, group) => sum + group.places.length, 0),
          }}
          locale={locale}
          t={t}
        />
      }
      aside={profile ? <CountryProfile profile={profile} t={t} /> : null}
    >
      <>
        {serving}

        <div className="flex flex-wrap items-center gap-3">
          {law.length > 0 && (
            <Link
              href={{ pathname: "/change", query: { in: view.canonicalPath } }}
              className="btn-primary min-h-11"
            >
              {t("changeHere")}
            </Link>
          )}
          <MyPlaceButton path={view.canonicalPath} name={view.name} />
        </div>

        {contest && <ContestNote {...contest} statusShown={!!profile} t={t} />}

        {tasks}

        {needs}

        {people}

        {proposals}

        {history}

        {funds}

        {bodies}

        {administration}

        <PlaceLawCard law={law} name={view.name} t={t} />

        {recent && recent.changes.length > 0 && (
          <PlaceRecentChanges recent={recent} law={law} place={view.name} locale={locale} t={t} />
        )}

        <PlaceFigures
          figures={figures}
          place={view.name}
          allHref={statisticsHref}
          locale={locale}
          t={t}
        />

        {local}

        {/* The reference parts, a row each until asked for. */}
        {(routesAlong(law).length > 0 || view.parts.length > 0) && (
          <div className="space-y-3">
            {routesAlong(law).length > 0 && (
              <PlaceRoutes
                law={law}
                locale={locale}
                t={t}
                here={[view.name, ...view.otherNames.map((n) => n.name)]}
              />
            )}
            {view.parts.length > 0 && <PlaceParts view={view} t={t} />}
          </div>
        )}

        {budget && <BudgetLinkCard {...budget} />}

        {view.alsoServedBy.length > 0 && (
          <section>
            <h2 className="mb-3 font-semibold text-fg-primary">{t("alsoServedBy")}</h2>
            <ul className="space-y-1 text-sm">
              {view.alsoServedBy.map((place, i) => (
                <li key={`${place.slugPath}-${i}`}>
                  <PlaceName place={place} />{" "}
                  <span className="text-fg-tertiary">({place.levelName})</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          aria-labelledby="place-tax"
          className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
        >
          <h2 id="place-tax" className="mb-2 font-semibold text-fg-primary">
            {t("tax.title")}
          </h2>
          <p className="text-sm text-fg-secondary">
            {view.takesTax === null
              ? // A country of the world pack is its own subject; the pack is the whole world.
                t("tax.noModel", { pack: view.packKey === WORLD_PACK ? view.name : view.packName })
              : view.takesTax
                ? t("tax.levies", { pack: view.packName })
                : t("tax.none")}
          </p>
          {view.refinedBy.length > 0 && (
            <p className="mt-2 text-sm text-fg-secondary">
              {t("tax.dependsOn", { place: view.name })}
            </p>
          )}
          {view.takesTax !== null && (
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <Link href={taxHref} className="text-fg-primary hover:underline">
                {t("tax.open", { pack: view.packName })} →
              </Link>
              <Link href={compareHref([view.slugPath])} className="text-fg-primary hover:underline">
                {t("compareLink")}
              </Link>
            </div>
          )}
        </section>

        {view.actions.length > 0 && (
          <section
            aria-labelledby="place-actions"
            className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <h2 id="place-actions" className="mb-1 font-semibold text-fg-primary">
              {t("actions.title")}
            </h2>
            <p className="mb-4 text-sm text-fg-secondary">{t("actions.intro")}</p>
            <ActionList
              actions={view.actions}
              due={(date) => t("actions.due", { date })}
              dueSource={t("actions.dueSource")}
            />
            <CalendarButton actions={view.actions} />
          </section>
        )}

        {view.lawAuthorities && view.lawAuthorities.length > 0 && (
          <div id="place-ask" className="scroll-mt-24">
            <LawChat
              scope={{ place: view.name, authorities: view.lawAuthorities }}
              title={t("ask.title", { place: view.name })}
              placeholder={t("ask.placeholder")}
              storeKey={`solon-place:${view.slugPath}`}
              starters={[t("ask.starters.one"), t("ask.starters.two"), t("ask.starters.three")]}
            />
          </div>
        )}

        <Disclosure
          title={t("record.title")}
          hint={t("record.hint", { count: view.sources.length })}
        >
          <p className="text-fg-secondary">
            {t("official")}: {t("officialNote")}
          </p>
          {(view.otherNames.length > 0 || view.identifiers.length > 0) && (
            <dl className="space-y-2">
              {view.otherNames.length > 0 &&
                row(
                  t("otherNames"),
                  view.otherNames.map((n) => (
                    <span key={`${n.locale}-${n.name}`} className="block" lang={n.locale}>
                      {n.name} <span className="text-fg-tertiary">({n.locale})</span>
                    </span>
                  )),
                )}
              {view.identifiers.map((id) =>
                row(
                  id.label,
                  id.url ? (
                    <a
                      href={id.url}
                      className="font-mono hover:underline"
                      rel="noopener noreferrer"
                    >
                      {id.value}
                    </a>
                  ) : (
                    <span className="font-mono">{id.value}</span>
                  ),
                  `${id.label}-${id.value}`,
                ),
              )}
            </dl>
          )}
          <SourceList sources={view.sources} t={t} />
        </Disclosure>
      </>
    </ProfileFrame>
  );
}
