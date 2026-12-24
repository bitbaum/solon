import { placeHref } from "@/lib/places/place-href";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TextBox } from "@/components/chat/text-box";
import { LawChat } from "@/components/law/law-chat";
import Excerpt from "@/components/law/excerpt";
import OfficialRoutes from "@/components/law/official-routes";
import { routesAlong } from "@/components/places/place-change";
import MyPlaceButton from "@/components/places/my-place-button";
import MyPlacesPick from "@/components/places/my-places-pick";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link, getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { localizeRoute, routesByReach } from "@/lib/config/law/routes";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { findLaw } from "@/lib/law/find";
import { loadPlaceLaw } from "@/lib/law/place-law";
import { loadPlacePage } from "@/lib/places/place-page";
import { searchPlaces } from "@/lib/places/search";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined, max: number) =>
  ((Array.isArray(v) ? v[0] : v) ?? "").trim().slice(0, max);
/** The authorities searched, nearest first: a commune, its canton, the country and a union. */
const LEVELS = 4;
const HITS = 4;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Change",
  });
  return { title: t("title"), description: t("intro") };
}

/**
 * From "I want this changed" to the step that changes it, starting where a person lives
 * (ROADMAP #change-a-rule): the place, the rule, who decides it and the official ways open to
 * them. Two plain GET forms, so it works without script and any step can be shared as a link.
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
  const t = await getTranslations({ locale, namespace: "Change" });
  const query = await searchParams;
  const typed = one(query.place, 100);
  const wish = one(query.q, 200);
  const today = new Date().toISOString().slice(0, 10);
  const path = one(query.in, 300);
  const view = path ? await loadPlacePage(db, placesConfig, path, today, locale) : null;
  const action = getPathname({ href: "/change", locale });
  const h2 = "headline text-2xl text-fg-primary";

  if (!view) {
    const hits = typed
      ? (await searchPlaces(db, placesConfig, typed, today, locale)).hits.slice(0, 10)
      : [];
    return (
      <PageLayout title={t("title")} description={t("intro")}>
        <div className="max-w-3xl space-y-6">
          <h2 className={h2}>{t("where")}</h2>
          <MyPlacesPick />
          <form action={action} method="get" role="search" className="flex items-end gap-2">
            {wish && <input type="hidden" name="q" value={wish} />}
            <TextBox
              id="change-place"
              name="place"
              label={t("where")}
              multiline={false}
              defaultValue={typed}
              required
              maxLength={100}
              placeholder={t("whereExample")}
              className="min-w-0 flex-1"
            />
            <button type="submit" className="btn-primary min-h-11">
              {t("search")}
            </button>
          </form>
          {(typed || path) && hits.length === 0 && (
            <p className="text-fg-secondary">{t("noPlace")}</p>
          )}
          {hits.length > 0 && (
            <ul className="divide-y divide-default overflow-hidden rounded-surface border border-default bg-surface-base">
              {hits.map((hit) => (
                <li key={hit.canonicalPath}>
                  <Link
                    href={{
                      pathname: "/change",
                      query: { in: hit.canonicalPath, ...(wish ? { q: wish } : {}) },
                    }}
                    className="flex min-h-11 flex-col px-5 py-3 hover:bg-surface-raised"
                  >
                    <span className="font-medium text-fg-primary">{hit.name}</span>
                    <span className="text-sm text-fg-tertiary">
                      {[hit.levelName, hit.parentName].filter(Boolean).join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageLayout>
    );
  }

  const here = view.canonicalPath;
  const law = await loadPlaceLaw(db, view.lawAuthorities ?? [], locale);
  const decides = routesAlong(law)
    .map(({ authority, routes }) => ({ authority, routes: routesByReach(routes) }))
    .filter(({ routes }) => routes.length > 0);
  // The nearest level's ways are open on arrival.
  const first = decides[0];

  return (
    <PageLayout title={t("titleIn", { place: view.name })} description={t("intro")}>
      <div className="max-w-3xl space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <MyPlaceButton path={here} name={view.name} />
          <Link href="/change" className="text-sm text-fg-secondary underline">
            {t("otherPlace")}
          </Link>
        </div>

        <section className="space-y-5" aria-labelledby="change-what">
          <h2 id="change-what" className={h2}>
            1. {t("what")}
          </h2>
          <form action={action} method="get" role="search" className="flex items-end gap-2">
            <input type="hidden" name="in" value={here} />
            <TextBox
              id="change-wish"
              name="q"
              label={t("what")}
              multiline={false}
              defaultValue={wish}
              required
              maxLength={200}
              placeholder={t("whatExample")}
              className="min-w-0 flex-1"
            />
            <button type="submit" className="btn-primary min-h-11">
              {t("search")}
            </button>
          </form>
          {wish && <p className="text-sm text-fg-tertiary">{t("whatHint")}</p>}
          {wish && (
            // The page stands at once; the law is read while the person looks at who decides.
            <Suspense
              key={wish}
              fallback={
                <p role="status" className="text-fg-secondary">
                  {t("searching")}
                </p>
              }
            >
              <Matches wish={wish} place={view.name} law={law} />
            </Suspense>
          )}
        </section>

        <section className="space-y-5" aria-labelledby="change-who">
          <h2 id="change-who" className={h2}>
            2. {t("who")}
          </h2>
          {decides.length === 0 ? (
            <p className="text-fg-secondary">{t("noWay", { place: view.name })}</p>
          ) : (
            <>
              <p className="text-fg-secondary">{t("whoIntro")}</p>
              {decides.map(({ authority, routes }) => (
                <Disclosure
                  key={authority.key}
                  title={authority.name}
                  hint={routes.map((r) => localizeRoute(r, locale).name).join(" · ")}
                  open={authority.key === first?.authority.key}
                >
                  <OfficialRoutes routes={routes} locale={locale} heading={false} />
                </Disclosure>
              ))}
            </>
          )}
        </section>

        <section className="space-y-5" aria-labelledby="change-then">
          <h2 id="change-then" className={h2}>
            3. {t("then")}
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-fg-secondary">
            <li>{t("steps.write")}</li>
            <li>{t("steps.support")}</li>
            <li>{t("steps.send")}</li>
          </ol>
          <Link href={placeHref(here)} className="inline-block text-sm text-fg-primary underline">
            {t("facts", { place: view.name })}
          </Link>
        </section>
      </div>
    </PageLayout>
  );
}

/** The rules that hold the typed words, nearest level first; else the assistant, open. */
async function Matches({
  wish,
  place,
  law,
}: {
  wish: string;
  place: string;
  law: Awaited<ReturnType<typeof loadPlaceLaw>>;
}) {
  const t = await getTranslations("Change");
  const found = await Promise.all(
    law.slice(0, LEVELS).map(async (authority) => ({
      authority,
      hits: (await findLaw(db, { query: wish, authority: authority.key, textLimit: HITS }))
        .provisions,
    })),
  );
  const matches = found.filter((f) => f.hits.length > 0);
  return (
    <>
      {matches.map(({ authority, hits }) => (
        <div key={authority.key} className="space-y-2">
          <h3 className="font-semibold text-fg-primary">{authority.name}</h3>
          <ul className="divide-y divide-default overflow-hidden rounded-surface border border-default bg-surface-base">
            {hits.map((hit) => (
              <li key={`${hit.actId}#${hit.path}`} className="space-y-2 px-5 py-4">
                <Link
                  href={`/law/${hit.actId}?at=${encodeURIComponent(hit.path)}`}
                  className="font-medium text-fg-primary hover:underline"
                >
                  {hit.title ?? hit.systematicNumber ?? hit.actId}
                  {hit.heading ? ` · ${hit.heading}` : ""}
                </Link>
                <p className="text-sm text-fg-secondary [overflow-wrap:anywhere]">
                  <Excerpt text={hit.excerpt} />
                </p>
                <Link
                  href={`/law/${hit.actId}/amend?at=${encodeURIComponent(hit.path)}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-fg-primary underline"
                >
                  {t("propose")}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {matches.length === 0 && <p className="text-fg-secondary">{t("noRule")}</p>}
      {/* In the reader's own language, over this place's law; their words are one tap away. */}
      <Disclosure title={t("ask")} open={matches.length === 0}>
        <LawChat
          key={wish}
          scope={{ place, authorities: law.map((a) => a.key) }}
          title={t("ask")}
          starters={[wish]}
          startersTitle={t("what")}
        />
      </Disclosure>
    </>
  );
}
