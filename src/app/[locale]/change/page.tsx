import { getTranslations, setRequestLocale } from "next-intl/server";
import OfficialRoutes from "@/components/law/official-routes";
import { routesAlong } from "@/components/places/place-change";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import WishPage from "@/components/wish/wish-page";
import type { FirstWay } from "@/components/wish/wish-answer";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { localizeRoute, routesByReach } from "@/lib/config/law/routes";
import { placesConfig } from "@/lib/config/places";
import { sharedPlace } from "@/lib/config/places/claimed-twice";
import { db } from "@/lib/db/client";
import { loadPlaceLaw } from "@/lib/law/place-law";
import { WISH_MAX } from "@/lib/law/wish/limits";
import { loadVoice } from "@/lib/places/place-brief";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { chainOf } from "@/lib/law/places";
import { placeHref } from "@/lib/places/place-href";
import { loadPlacePage } from "@/lib/places/place-page";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined, max: number) =>
  ((Array.isArray(v) ? v[0] : v) ?? "").trim().slice(0, max);
/** Below this World Bank score for voice, asking for a change in public can cost a person dearly. */
const RISKY_VOICE = 35;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({ locale: toLocale((await params).locale), namespace: "Wish" });
  return { title: t("label"), description: t("lead") };
}

/**
 * A person says what they want; the page answers with the three choices they have
 * (design: docs/design/2026-12-three-choices.md). What is known without asking
 * anyone, the official ways in and how safe it is to speak, is read here.
 */
export default async function ChangePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Wish" });
  const routeWords = await getTranslations({ locale, namespace: "Amend.amendment" });
  const query = await searchParams;
  const path = one(query.in, 300);
  const today = new Date().toISOString().slice(0, 10);
  const view = path ? await loadPlacePage(db, placesConfig, path, today, locale) : null;
  const here = view?.canonicalPath ?? null;
  if (!view || !here)
    return (
      <PageLayout title={t("label")} description={t("lead")}>
        <div className="max-w-3xl">
          <WishPage ways={{}} asked={one(query.q, WISH_MAX)} />
        </div>
      </PageLayout>
    );

  const [law, voice] = await Promise.all([
    loadPlaceLaw(db, view.lawAuthorities ?? [], locale),
    loadVoice(db, placesConfig, view, locale),
  ]);
  const levels = routesAlong(law)
    .map(({ authority, routes }) => ({ authority, routes: routesByReach(routes) }))
    .filter(({ routes }) => routes.length > 0);
  const ways: Record<string, FirstWay> = Object.fromEntries(
    levels.map(({ authority, routes }) => {
      const route = localizeRoute(routes[0]!, locale);
      return [
        authority.key,
        {
          name: route.name,
          open: route.openTo ? routeWords(`openTo.${route.openTo}`) : null,
          outcome: route.outcome,
          source: `${route.source.title}, ${route.source.provision}`,
          url: route.source.url,
          online: route.online ?? null,
        },
      ];
    }),
  );
  // A reform is started for the nearest authority whose law applies here.
  const nearest = (view.lawAuthorities ?? [])
    .map((key) => chainOf(key))
    .sort((a, b) => b.length - a.length)[0]?.[0];
  const reform = await getTranslations({ locale, namespace: "Reform.list" });
  const reformFor = nearest
    ? {
        authority: nearest.key,
        name: authorityName(await loadAuthorityNames(locale), nearest.key),
      }
    : null;
  const shared = sharedPlace(here);
  const risky = !!voice && voice.value < RISKY_VOICE;
  const states = new Intl.DisplayNames([locale], { type: "region" });
  const state = (code: string) => states.of(code) ?? code;

  return (
    <PageLayout title={t("label")} description={t("lead")}>
      <div className="max-w-3xl">
        <WishPage
          place={{ path: here, name: view.name }}
          asked={one(query.q, WISH_MAX) || undefined}
          ways={ways}
          risky={risky}
        >
          <div className="space-y-4">
            {shared && (
              <div className="space-y-2 rounded-surface border border-default bg-surface-raised p-4">
                <p className="text-sm text-fg-primary">
                  {shared.controls && shared.claims
                    ? t("twice.fact", {
                        controls: state(shared.controls),
                        claims: state(shared.claims),
                      })
                    : t("twice.shared")}
                </p>
                <p className="flex flex-wrap gap-x-5 text-sm">
                  {shared.others.map((other) => (
                    <Link
                      key={other.state}
                      href={{ pathname: "/change", query: { in: other.ask } }}
                      className="inline-flex min-h-11 items-center underline"
                    >
                      {t("twice.other", { state: state(other.state) })}
                    </Link>
                  ))}
                  <Link
                    href={`/places/contested/${shared.contest}`}
                    className="inline-flex min-h-11 items-center underline"
                  >
                    {t("twice.compare")}
                  </Link>
                </p>
              </div>
            )}
            {risky && (
              <p className="rounded-surface border border-default bg-surface-raised p-4 text-sm text-fg-primary">
                {t("careful", { place: voice.of, score: Math.round(voice.value) })}
              </p>
            )}
            {levels.length === 0 && (
              <p className="text-sm text-fg-secondary">{t("change.noWay", { place: view.name })}</p>
            )}
            {levels.map(({ authority, routes }) => (
              <Disclosure
                key={authority.key}
                title={t("change.ways", { name: authority.name })}
                hint={routes.map((r) => localizeRoute(r, locale).name).join(" · ")}
              >
                <OfficialRoutes routes={routes} locale={locale} heading={false} />
              </Disclosure>
            ))}
            {reformFor && (
              <Link
                href={`/law/programmes/new?for=${reformFor.authority}`}
                className="btn-secondary min-h-12 w-full sm:w-auto"
              >
                {reform("startFor", { place: reformFor.name })}
              </Link>
            )}
            <Link
              href={placeHref(here)}
              className="inline-flex min-h-11 items-center text-sm underline"
            >
              {t("facts", { place: view.name })}
            </Link>
          </div>
        </WishPage>
      </div>
    </PageLayout>
  );
}
