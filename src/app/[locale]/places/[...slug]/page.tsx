import PlaceProposals, { proposalsCovering } from "@/components/places/place-proposals";
import PlaceLineage from "@/components/places/place-lineage";
import { governmentFor, placePath } from "@/lib/government/governments";
import { lineageFor } from "@/lib/config/world/lineage";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPathname, redirect } from "@/i18n/navigation";
import { toLocale, type Locale } from "@/i18n/routing";
import PlaceProfile from "@/components/places/place-profile";
import PlacePeople from "@/components/places/place-people";
import BudgetLinkCard from "@/components/budgets/budget-link-card";
import { movesHref } from "@/lib/places/place-href";
import { hasFlows } from "@/lib/places/flows";

import PlaceNeeds from "@/components/places/place-needs";
import { causiusPlace } from "@/lib/places/needs";
import PlaceFunds from "@/components/places/place-funds";
import PlaceTasksList from "@/components/places/place-tasks";
import { administrationFor, tasksFor } from "@/lib/config/services";
import PlaceAdministrationList from "@/components/places/place-administration";
import PlaceBodies from "@/components/places/place-bodies";
import { bodiesOfPlace } from "@/lib/config/bodies";
import { loadChainFunds, loadPlaceSplit } from "@/lib/places/place-fund";
import { loadPlaceGroups, placeForGroup } from "@/lib/places/groups";
import WorldRegionPage from "@/components/places/world-region-page";
import { placesConfig } from "@/lib/config/places";
import { regionName, worldRegion, worldRegionByCode, type WorldRegion } from "@/lib/config/world";
import { loadWorldProfile, type WorldProfileView } from "@/lib/places/world-profile";
import BothSides, { MatterButtons } from "@/components/places/both-sides";
import { servingFor } from "@/lib/config/places/serving";
import { placePhoto } from "@/lib/places/place-photo";
import PlaceHero from "@/components/places/place-hero";
import { placeHero, placeViewHero } from "@/components/places/place-page-hero";
import { profileStatus } from "@/components/places/country-profile";
import { PlaceTrail } from "@/components/places/place-head";
import ShareButton from "@/components/places/share-button";
import type { PlaceLaw } from "@/lib/law/place-law";
import type { PlaceLink } from "@/lib/places/place-view";
import type { PlacesTranslator } from "@/components/places/translator";
import type { BudgetLink } from "@/components/budgets/budget-link-card";
import { holderOfRegion } from "@/lib/budgets/holders";
import { holdsBudget } from "@/lib/budgets/read";
import { db } from "@/lib/db/client";
import { countryLawKey, loadCountryLaw, loadPlaceLaw } from "@/lib/law/place-law";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { contestNote, contestNoteForUnit, contestSlugForPack } from "@/lib/places/contest-view";
import { loadPlacePage } from "@/lib/places/place-page";
import { findPlace } from "@/lib/places/paths";
import { countryOfPlace } from "@/lib/places/place-country";
import { hyphenated } from "@/lib/places/world-slug-redirects";
import PlaceResidents from "@/components/people/place-residents";
import { peopleOfPlace } from "@/lib/people/store";
import { countryPlaceId, loadProfileFigures } from "@/lib/places/profile-figures";
import { GAPS } from "@/lib/config/statistics/gaps";
import { catalogueHrefFor } from "@/lib/statistics/place-catalogue";
import { recentChanges } from "@/lib/law/recent";
import { WORLD_PACK } from "@/lib/config/places/countries/world";
import PlaceCommuneData from "@/components/places/place-commune-data";
import { loadPlaceVotes } from "@/lib/places/federal-votes";
import { loadPlaceNumbers } from "@/lib/places/place-numbers";
import { placeLabels } from "@/lib/statistics/read";

// Rendered on every visit. ISR was tried and left (2026-11-12): Next keeps every rendered URL on
// the server's disk, a few thousand places in five languages and any made-up path besides, with
// no bound. What a view costs is cut instead: one-query lookups, the law counts of the place's
// own authorities, every statistic in one query.
export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string[] }>;

const today = () => new Date().toISOString().slice(0, 10);

const load = cache((slugPath: string, locale: string) =>
  loadPlacePage(db, placesConfig, slugPath, today(), locale),
);

const slugPathOf = (slug: string[]) => slug.map(decodeURIComponent).join("/");

/** The way into a country's public budget, when Solon holds one for it. */
async function budgetLink(
  region: WorldRegion | undefined,
  locale: Locale,
): Promise<BudgetLink | null> {
  const holder = region ? holderOfRegion(region) : null;
  if (!region || !holder || !(await holdsBudget(db, holder))) return null;
  const t = await getTranslations({ locale, namespace: "Budgets" });
  const place = regionName(region, locale);
  return {
    title: t("placeCard.title"),
    text: t("placeCard.text", { place }),
    open: t("placeCard.open"),
    href: `/budgets/${region.slug}`,
  };
}

/** A country's, territory's or proclaimed state's profile, by its world entry. */
const profileOf = (region: WorldRegion | undefined, locale: Locale) =>
  region
    ? loadWorldProfile(db, region, locale, worldRegionByCode, (r) => regionName(r, locale))
    : Promise.resolve(null);

/** A country's figures where Solon holds its place, by its country code. */
async function figuresOfRegion(code: string | null | undefined, locale: Locale) {
  const id = code ? await countryPlaceId(db, code) : null;
  return id ? loadProfileFigures(db, placesConfig, id, locale) : [];
}

/** A country or territory Solon holds no places for, by its one-segment path. */
const regionOf = (slug: string[]) =>
  slug.length === 1 ? worldRegion(slugPathOf(slug)) : undefined;

/** Profiles listed on a place's page. */
const RESIDENTS_SHOWN = 24;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const t = await getTranslations({ locale, namespace: "Places" });
  // The card a shared link shows: the place's photograph and name (src/app/api/og/place).
  const card = {
    images: [
      {
        url: `/api/og/place?locale=${locale}&path=${encodeURIComponent(slugPathOf(slug))}`,
        width: 1200,
        height: 630,
      },
    ],
  };
  const view = await load(slugPathOf(slug), locale);
  if (view) {
    const values = { name: view.name, level: view.levelName, pack: view.packName };
    const title = t("metaTitle", values);
    const description = t("metaDescription", values);
    return {
      title,
      description,
      openGraph: { title, description, ...card },
      twitter: { card: "summary_large_image", ...card },
    };
  }
  const region = regionOf(slug);
  if (!region) return {};
  const name = regionName(region, locale);
  const description = t("world.metaDescription", { place: name });
  return {
    title: name,
    description,
    openGraph: { title: name, description, ...card },
    twitter: { card: "summary_large_image", ...card },
  };
}

/**
 * One place, by its path: /places/<pack>/<segment>/… (design §4.1, §9), at
 * any level. A country or territory Solon holds no places for has a page at
 * /places/<its slug> all the same; one whose places Solon holds is sent to
 * its pack's path, and one the world pack holds to /places/world/<its slug>.
 */
export default async function PlacePage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  const site = await getTranslations({ locale, namespace: "Site" });
  const view = await load(slugPathOf(slug), locale);
  if (view) {
    // A path the place once had, or its pack root spelt with underscores: one URL per place.
    if (view.canonicalPath !== slugPathOf(slug)) {
      permanentRedirect(getPathname({ href: `/places/${view.canonicalPath}`, locale }));
    }
    const law = await loadPlaceLaw(db, view.lawAuthorities ?? [], locale);
    const key = countryLawKey(view.region);
    const taxHref = key ? `/places/tax?in=${key}` : "/places/tax";
    const pack = placesConfig.packs.find((p) => p.key === view.packKey);
    // A claimed place's pack, or a unit that is one side of land another pack's unit also claims.
    const contest =
      contestNote(pack ? contestSlugForPack(pack) : null, locale) ??
      contestNoteForUnit(view.refs, locale);
    // A country's budget, profile and photograph are shown on the country's own page only.
    const country = countryOfPlace(view, pack);
    const budget = await budgetLink(country, locale);
    const profile = await profileOf(country, locale);
    // More than one authority answers for it: what each offers comes before anything else.
    const serving = servingFor(view.canonicalPath);
    const hero = placeViewHero({
      view,
      country: country?.slug ?? null,
      profile,
      law,
      buttons: serving && <MatterButtons serving={serving} t={t} />,
      t,
    });
    const [numbers, votes, people, causiusCode, chainFunds, forGroup] = await Promise.all([
      loadPlaceNumbers(db, view.id),
      loadPlaceVotes(db, view.id),
      loadPlaceGroups(
        db,
        { id: view.id, slugPath: view.slugPath },
        locale,
        pack?.defaultLocales ?? [],
      ),
      causiusPlace(db, view.id),
      loadChainFunds(db, view.id, locale, pack),
      placeForGroup(db, placesConfig, view.canonicalPath, locale),
    ]);
    // Where two sides claim the land, a list of who lives there could be used against them.
    const residents = contest ? [] : await peopleOfPlace(db, view.id, RESIDENTS_SHOWN);
    // What the people here would choose: OrangeCat names places by country, region and locality.
    const split = forGroup ? await loadPlaceSplit(forGroup) : null;
    const code =
      numbers.length > 0 || votes.length > 0
        ? ((await placeLabels(db, placesConfig, [view.id], locale)).get(view.id)?.code ?? null)
        : null;
    const figures = await loadProfileFigures(db, placesConfig, view.id, locale);
    const moved = await hasFlows(db, placesConfig, view.id);
    const movesText = await getTranslations({ locale, namespace: "Moves" });
    return (
      <PlaceProfile
        view={view}
        law={law}
        taxHref={taxHref}
        contest={contest}
        serving={serving && <BothSides serving={serving} locale={locale} t={t} />}
        budget={budget}
        profile={profile}
        hero={hero}
        figures={figures}
        statisticsHref={catalogueHrefFor(view.refs, {
          hasFigures: figures.length > 0,
          coverage: GAPS.coverage,
        })}
        recent={await recentChanges(
          db,
          law.map((a) => a.key),
          today(),
          locale,
        )}
        local={
          <>
            {moved && (
              <div data-moves-link>
                <BudgetLinkCard
                  title={movesText("cardTitle")}
                  text={movesText("cardLead")}
                  open={movesText("cardOpen")}
                  href={movesHref(view.canonicalPath)}
                />
              </div>
            )}
            <PlaceCommuneData
              place={view.name}
              code={code}
              numbers={numbers}
              votes={votes}
              locale={locale}
              t={t}
            />
          </>
        }
        needs={
          <PlaceNeeds
            place={view.name}
            code={causiusCode}
            locale={locale}
            hasChat={(view.lawAuthorities?.length ?? 0) > 0}
            t={t}
          />
        }
        tasks={(() => {
          const list = tasksFor(view.canonicalPath);
          const government = governmentFor(view.canonicalPath);
          return list || government ? (
            <>
              {list && <PlaceTasksList place={view.name} list={list} locale={locale} t={t} />}
              {government && (
                <Link href={placePath(government)} className="btn-primary mt-4 min-h-11">
                  {site("links.government")}
                </Link>
              )}
            </>
          ) : null;
        })()}
        bodies={
          <PlaceBodies
            place={view.name}
            bodies={bodiesOfPlace(view.refs)}
            locale={locale}
            t={await getTranslations({ locale, namespace: "Bodies" })}
          />
        }
        administration={(() => {
          const admin = administrationFor(view.canonicalPath);
          return admin ? (
            <PlaceAdministrationList place={view.name} admin={admin} locale={locale} t={t} />
          ) : null;
        })()}
        funds={<PlaceFunds place={view.name} chain={chainFunds} split={split} t={t} />}
        history={<PlaceLineage lineage={lineageFor(view.refs)} locale={locale} />}
        proposals={<PlaceProposals proposals={proposalsCovering(view.refs)} locale={locale} />}
        people={
          <>
            <PlacePeople
              place={view.name}
              path={view.canonicalPath}
              groups={people.groups}
              total={people.total}
              t={t}
            />
            <PlaceResidents place={view.name} people={residents} />
          </>
        }
        locale={locale}
        t={t}
      />
    );
  }

  const region = regionOf(slug);
  if (!region) notFound();
  const pack = region.code ? placesConfig.packs.find((p) => p.region === region.code) : undefined;
  if (pack && hyphenated(pack.key) !== region.slug) {
    redirect({ href: `/places/${hyphenated(pack.key)}`, locale });
  }
  // A country no pack holds in depth is a place of the world pack, under the
  // same slug; its page there carries its figures. A place another state
  // claims keeps this page, which says so.
  // Whether the world pack holds it: a two-query lookup, not a full page load.
  if (
    !pack &&
    !region.claimedBy &&
    (await findPlace(db, placesConfig, `${WORLD_PACK}/${region.slug}`))
  ) {
    redirect({ href: `/places/${WORLD_PACK}/${region.slug}`, locale });
  }
  const profile = await profileOf(region, locale);
  const name = regionName(region, locale);
  const law = region.code
    ? await loadCountryLaw(db, region.code, locale)
    : // A place beyond the ISO list that makes law (Liberland) has an authority by its slug.
      LAW_AUTHORITIES.some((a) => a.key === region.slug)
      ? await loadPlaceLaw(db, [region.slug], locale)
      : [];
  const figures = await figuresOfRegion(region.code, locale);
  return (
    <WorldRegionPage
      name={name}
      contest={contestNote(region.slug, locale)}
      budget={await budgetLink(region, locale)}
      law={law}
      profile={profile}
      figures={figures}
      statisticsHref={catalogueHrefFor(region.code ? [`iso_3166_1:${region.code}`] : [], {
        hasFigures: figures.length > 0,
        coverage: GAPS.coverage,
      })}
      recent={await recentChanges(
        db,
        law.map((a) => a.key),
        today(),
        locale,
      )}
      locale={locale}
      hero={placeHero({
        keys: [`world:${region.slug}`],
        title: name,
        kicker: profile ? t(`profile.kicker.${profile.kind}`) : t("world.kicker"),
        line: profile ? profileStatus(profile, t) : null,
        profile,
        law,
        above: [],
        path: null,
        t,
      })}
      t={t}
    />
  );
}
