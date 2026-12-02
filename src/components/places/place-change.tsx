import { getFormatter } from "next-intl/server";
import OfficialRoutes from "@/components/law/official-routes";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { localizeRoute, routesOfAuthority } from "@/lib/config/law/routes";
import { LOCAL_SAY_EXAMPLES } from "@/lib/config/law/routes-world";
import type { PlaceLaw } from "@/lib/law/place-law";
import type { RecentChange } from "@/lib/law/recent";
import type { PlacesTranslator } from "./translator";

/**
 * How the law that applies to a place is changed by the people it applies
 * to, for each authority from the nearest up that has an official route (a
 * commune's initiative, a canton's, the country's), and what changed in that
 * law over the past year. Each part shows only where Solon holds it.
 */
/** The authorities from the place up that have an official route, each with its routes. */
export const routesAlong = (law: readonly PlaceLaw[]) =>
  law
    .map((a) => ({ authority: a, routes: routesOfAuthority(a.key) }))
    .filter((a) => a.routes.length > 0);

/** Whether a text names one of the place's own names (a route's `concerns`, an example's place). */
const namesHere = (text: string | undefined, here: readonly string[]) =>
  !!text && here.some((n) => n.length >= 4 && text.toLowerCase().includes(n.toLowerCase()));

export async function PlaceRoutes({
  law,
  locale,
  t,
  here = [],
}: {
  law: readonly PlaceLaw[];
  locale: Locale;
  t: PlacesTranslator;
  /** The page's own place, by its names: its routes and examples come first. */
  here?: readonly string[];
}) {
  const withRoutes = routesAlong(law);
  if (withRoutes.length === 0) return null;
  // Folded: the bars and provisions are for the reader about to sign, not for every visit.
  const names = [
    ...new Set(withRoutes.flatMap((a) => a.routes.map((r) => localizeRoute(r, locale).name))),
  ];
  return (
    <Disclosure id="place-routes" title={t("change.title")} hint={names.join(" · ")}>
      <p className="mb-0 text-fg-secondary">{t("change.intro")}</p>
      {withRoutes.map(({ authority, routes }) => {
        const examples = LOCAL_SAY_EXAMPLES.filter((e) => e.country === authority.key)
          .map((e, i) => ({ e, i, first: namesHere(e.place, here) ? 0 : 1 }))
          .sort((a, b) => a.first - b.first || a.i - b.i)
          .map(({ e }) => e);
        return (
          <div key={authority.key} className="space-y-3">
            {withRoutes.length > 1 && (
              <h3 className="text-sm font-semibold text-fg-secondary">{authority.name}</h3>
            )}
            <OfficialRoutes
              routes={routes}
              locale={locale}
              heading={false}
              local={{
                title: t("change.localTitle"),
                intro: t("change.localIntro"),
                isHere: (r) => namesHere(r.concerns, here),
                examples: examples.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-fg-secondary">
                      {t("change.examplesTitle")}
                    </h4>
                    <ul className="space-y-2 text-sm text-fg-secondary">
                      {examples.map((e) => {
                        // Matched by its English place above; shown in the reader's language.
                        const words = locale === "en" ? undefined : e.text?.[locale];
                        return (
                          <li key={`${e.place}-${e.year}`}>
                            <span className="font-medium text-fg-primary">
                              {words?.place ?? e.place}, {e.year}:
                            </span>{" "}
                            {words?.what ?? e.what}{" "}
                            <a href={e.url} className="underline" rel="noopener">
                              {t("change.exampleSource")}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ),
              }}
            />
          </div>
        );
      })}
    </Disclosure>
  );
}

/** The newest changes shown; the rest of the year is one row away. */
const SHOWN = 3;

export async function PlaceRecentChanges({
  recent,
  law,
  place,
  locale,
  t,
}: {
  recent: { total: number; changes: readonly RecentChange[] };
  law: readonly PlaceLaw[];
  place: string;
  locale: Locale;
  t: PlacesTranslator;
}) {
  if (recent.changes.length === 0) return null;
  const format = await getFormatter({ locale });
  const names = new Map(law.map((a) => [a.key, a.name]));
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T00:00:00Z`), { dateStyle: "medium", timeZone: "UTC" });
  const changeList = (changes: readonly RecentChange[]) => (
    <ul className="divide-y divide-default overflow-hidden rounded-surface border border-default bg-surface-base">
      {changes.map((c) => (
        <li key={c.actId}>
          <Link
            href={`/law/${c.actId}`}
            className="flex min-h-11 flex-col gap-1 px-5 py-3 hover:bg-surface-raised sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <span className="min-w-0">
              <span className="block font-medium text-fg-primary [overflow-wrap:anywhere]">
                {c.title}
              </span>
              {law.length > 1 && (
                <span className="block text-xs text-fg-tertiary">
                  {names.get(c.authority) ?? c.authority}
                </span>
              )}
            </span>
            <span className="shrink-0 text-sm text-fg-tertiary">
              {t(c.amended ? "recent.amended" : "recent.new", { date: date(c.inForceFrom) })}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-labelledby="place-recent" className="space-y-4">
      <div>
        <h2 id="place-recent" className="headline scroll-mt-24 text-2xl text-fg-primary">
          {t("recent.title")}
        </h2>
        <p className="mb-0 mt-2 text-sm text-fg-secondary">
          {t("recent.intro", { place, count: recent.total })}
        </p>
      </div>
      {changeList(recent.changes.slice(0, SHOWN))}
      {recent.changes.length > SHOWN && (
        <Disclosure title={t("recent.more", { count: recent.changes.length - SHOWN })}>
          {changeList(recent.changes.slice(SHOWN))}
        </Disclosure>
      )}
    </section>
  );
}
