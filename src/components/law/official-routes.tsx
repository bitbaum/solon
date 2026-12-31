import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizeRoute, type OfficialRoute } from "@/lib/config/law/routes";
import { bodiesOfKinds, bodyName } from "@/lib/config/bodies";
import type { Locale } from "@/i18n/routing";

const card = "rounded-surface border border-default bg-surface-base p-5 sm:p-6";

/**
 * How a law is officially changed from outside the legislature: each route's
 * bar (who signs, how many, in what time), what it obliges the authority to do
 * and the provision that says so, in the reader's language where the route has
 * words for it and in English where it has not. Where no route is known it
 * says so. One component for the act, the proposal form and a proposal, so the
 * route looks the same wherever it is read (design:
 * docs/design/2026-11-amending-the-law.md, "The official route").
 *
 * Routes that change the law come first; routes by which one person contests
 * their own case (a fine) follow under their own heading, since they change
 * nothing for anyone else. Each says whom it is open to when its source does,
 * and, on a proposal's page, a route Solon drafts a letter for links to it.
 */
export default async function OfficialRoutes({
  routes,
  locale,
  headingId = "routes",
  heading = true,
  title,
  letterHref,
  local,
}: {
  routes: readonly OfficialRoute[];
  locale: Locale;
  headingId?: string;
  /** False where the page around it already names the section (a place's profile). */
  heading?: boolean;
  /** The section's heading where the page asks a different question of the routes. */
  title?: string;
  /** Where the letter for a route is written; given only where there is a proposal to carry. */
  letterHref?: (routeKey: string) => string;
  /**
   * Where a part of the country gets more say: its heading, intro and the
   * places that took such a route. Without it, local routes stand with the rest.
   */
  local?: {
    title: string;
    intro: string;
    examples?: ReactNode;
    /** A route that concerns the page's own place, shown first. */
    isHere?: (route: OfficialRoute) => boolean;
  };
}) {
  const t = await getTranslations({ locale, namespace: "Amend.amendment" });
  const format = await getFormatter({ locale });
  const apart = (r: OfficialRoute) => !!local && !!r.local;
  const lawRoutes = routes.filter((r) => r.purpose !== "case" && !apart(r));
  const here = local?.isHere ?? (() => false);
  // The page's own place first; otherwise the order the sources give.
  const localRoutes = routes
    .filter(apart)
    .map((r, i) => ({ r, i, first: here(r) ? 0 : 1 }))
    .sort((a, b) => a.first - b.first || a.i - b.i)
    .map(({ r }) => r);
  const caseRoutes = routes.filter((r) => r.purpose === "case");

  const routeCard = (raw: OfficialRoute) => {
    const route = localizeRoute(raw, locale);
    // The bodies the route names, where the place has them recorded, each on its own site.
    const starters = bodiesOfKinds(route.authority, route.startedBy ?? []);
    return (
      <li key={route.key} className={`${card} space-y-2`}>
        <h3 className="font-medium text-fg-primary">{route.name}</h3>
        {route.concerns && <p className="text-sm text-fg-tertiary">{route.concerns}</p>}
        {route.openTo && (
          <p className="text-sm font-medium text-fg-primary">{t(`openTo.${route.openTo}`)}</p>
        )}
        <p className="text-sm text-fg-secondary">
          {route.signatures === null
            ? route.barSetElsewhere
              ? route.whoMaySign
              : t("routeNoBar", { who: route.whoMaySign })
            : "count" in route.signatures
              ? t("routeBar", {
                  count: format.number(route.signatures.count),
                  who: route.whoMaySign,
                })
              : t("routeShare", {
                  percent: format.number(route.signatures.percent),
                  of: route.signatures.of,
                  who: route.whoMaySign,
                })}
          {route.window &&
            ` ${
              "months" in route.window
                ? t("routeWindowMonths", { months: route.window.months })
                : t("routeWindowDays", { days: route.window.days })
            }`}
        </p>
        {starters.length > 0 && (
          <p className="text-sm text-fg-secondary" data-route-bodies>
            {t("routeBodies")}{" "}
            {starters.map((body, i) => {
              const name = bodyName(body, locale);
              return (
                <span key={body.key}>
                  {i > 0 && " · "}
                  <a
                    href={body.website.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    lang={name.gloss ? undefined : name.lang}
                    className="text-fg-primary underline underline-offset-4"
                  >
                    {name.gloss ?? name.own} ↗
                  </a>
                </span>
              );
            })}
          </p>
        )}
        {route.alsoBy && (
          <p className="text-sm text-fg-secondary">{t("routeAlsoBy", { who: route.alsoBy })}</p>
        )}
        {route.alsoRequired && route.alsoRequired.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-secondary [overflow-wrap:anywhere]">
            {route.alsoRequired.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>
        )}
        <p className="text-sm text-fg-secondary">{route.outcome}</p>
        {route.cannotChange && <p className="text-sm text-fg-tertiary">{route.cannotChange}</p>}
        {route.quote && (
          <blockquote className="border-l-2 border-default pl-3 text-sm text-fg-secondary [overflow-wrap:anywhere]">
            <p>{route.quote.text}</p>
            {route.quote.original && (
              <p className="mt-1 text-fg-tertiary">{route.quote.original}</p>
            )}
          </blockquote>
        )}
        <p className="text-xs text-fg-tertiary [overflow-wrap:anywhere]">
          <a href={route.source.url} className="underline" rel="noopener">
            {t("routeSource", {
              provision: route.source.provision,
              title: route.source.title,
            })}
          </a>
        </p>
        {route.online && (
          <a
            href={route.online.url}
            className="btn-secondary inline-flex min-h-11 w-full items-center justify-center sm:w-auto"
            rel="noopener"
          >
            {t("routeOnline", { site: route.online.name })} ↗
          </a>
        )}
        {route.letter && letterHref && (
          <Link
            href={letterHref(route.key)}
            className="btn-frame inline-flex w-full justify-center sm:w-auto"
          >
            {t(`writeLetter.${route.letter.kind}`)}
          </Link>
        )}
      </li>
    );
  };

  return (
    <section className="space-y-4" aria-labelledby={heading ? headingId : undefined}>
      {heading && (
        <h2 id={headingId} className="headline text-2xl text-fg-primary">
          {title ?? t("routes")}
        </h2>
      )}
      {lawRoutes.length === 0 ? (
        <p className="text-fg-secondary">{t("noRoute")}</p>
      ) : (
        <ul className="space-y-4">{lawRoutes.map(routeCard)}</ul>
      )}
      {local && localRoutes.length > 0 && (
        <>
          <h3 className="headline pt-2 text-xl text-fg-primary">{local.title}</h3>
          <p className="text-sm text-fg-secondary">{local.intro}</p>
          <ul className="space-y-4">{localRoutes.map(routeCard)}</ul>
          {local.examples}
        </>
      )}
      {caseRoutes.length > 0 && (
        <>
          <h3 className="headline pt-2 text-xl text-fg-primary">{t("caseRoutes")}</h3>
          <p className="text-sm text-fg-secondary">{t("caseRoutesIntro")}</p>
          <ul className="space-y-4">{caseRoutes.map(routeCard)}</ul>
        </>
      )}
    </section>
  );
}
