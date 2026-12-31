import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import FileLink from "@/components/government/file-link";
import GovernmentFinder from "@/components/government/government-finder";
import { NeedLinks } from "@/components/government/help-list";
import OfficeList from "@/components/government/office-list";
import { EventList, ProcessList } from "@/components/government/process-list";
import { ServiceList } from "@/components/government/service-list";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { flowsPlaceAt } from "@/lib/places/flows";
import { movesHref, placeHref } from "@/lib/places/place-href";
import { DIRECTORY_PAGE, REGISTER_PAGE } from "@/lib/config/services/zurich/parse";
import { textIn } from "@/lib/config/services/types";
import {
  eventsOf,
  eventView,
  governmentOf,
  processesByTopic,
  recordOf,
  ZURICH,
} from "@/lib/government/governments";
import { mostNeeded, needsOf, needView } from "@/lib/government/help";
import {
  isZurich,
  officesByLevel,
  officesIn,
  officeView,
  servicesByTopic,
  ZURICH_OFFICES,
  ZURICH_READ_ON,
  ZURICH_SERVICES,
} from "@/lib/government/offices";
import { CONTACT_EMAIL } from "@/lib/site-config";

// The page is written out in config but for one line: whether moves are counted for the place,
// which the database says. Read again each hour, so the link appears soon after an import.
export const revalidate = 3600;

type Params = Promise<{ locale: string; place: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place } = await params;
  const government = governmentOf(place);
  if (!government) return {};
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Government" });
  return {
    title: t("title", { place: textIn(government.place, locale) }),
    description: t("lead"),
  };
}

/** A place's authorities on one page, at every level (docs/design/2026-12-zurich-government.md). */
export default async function GovernmentPage({ params }: { params: Params }) {
  const { locale: asked, place } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  if (!government) notFound();
  const name = textIn(government.place, locale);
  const record = recordOf(government);
  const events = eventsOf(government).map((e) => eventView(e, locale, government));
  // The canton's and the city's offices are one directory; its long list stays on the city's page.
  const needs = needsOf(government).map((n) => needView(n, locale, government));
  const directory = isZurich(government);
  const offices = directory ? [] : officesIn(government).map(officeView);
  const t = await getTranslations({ locale, namespace: "Government" });
  const moves = await getTranslations({ locale, namespace: "Moves" });
  // Linked only where a count of moves is held for the place.
  const movesPlace = await flowsPlaceAt(db, placesConfig, government.path);
  const out = "underline underline-offset-4";
  return (
    <PageLayout title={t("title", { place: name })} description={t("lead")}>
      <div className="max-w-3xl space-y-10">
        <div className="space-y-4">
          <GovernmentFinder />
          <Link
            href="/government"
            className={`inline-flex min-h-11 items-center text-sm ${out}`}
            data-elsewhere
          >
            {t("elsewhere")}
          </Link>
        </div>
        <FileLink />
        <section className="space-y-3" aria-labelledby="gov-most">
          <h2 id="gov-most" className="headline text-2xl text-fg-primary">
            {t("most")}
          </h2>
          <ProcessList tasks={mostNeeded(government, locale)} />
        </section>
        {needs.length > 0 && (
          <section className="space-y-3" aria-labelledby="gov-help">
            <h2 id="gov-help" className="headline text-2xl text-fg-primary">
              {t("help.title")}
            </h2>
            <p className="max-w-prose text-fg-secondary">{t("help.lead")}</p>
            <NeedLinks needs={needs} />
          </section>
        )}
        {events.length > 0 && (
          <section className="space-y-3" aria-labelledby="gov-life">
            <h2 id="gov-life" className="headline text-2xl text-fg-primary">
              {t("life")}
            </h2>
            <EventList events={events} />
          </section>
        )}
        <section className="space-y-3" aria-labelledby="gov-do">
          <h2 id="gov-do" className="headline text-2xl text-fg-primary">
            {t("all")}
          </h2>
          {processesByTopic(locale, government).map(({ topic, tasks }) => (
            <Disclosure
              key={topic}
              title={t(`topic.${topic}`)}
              hint={tasks.map((task) => task.title).join(" · ")}
            >
              <ProcessList tasks={tasks} />
            </Disclosure>
          ))}
        </section>
        {government === ZURICH && (
          <Disclosure title={t("browse", { count: ZURICH_SERVICES.length })} hint={t("browseHint")}>
            <div className="space-y-3">
              {servicesByTopic(locale).map(({ topic, services }) => (
                <Disclosure
                  key={topic}
                  title={<span lang="de">{topic}</span>}
                  hint={services.length}
                >
                  <ServiceList services={services} />
                </Disclosure>
              ))}
            </div>
          </Disclosure>
        )}
        {movesPlace && (
          <section className="space-y-2">
            <Link
              href={movesHref(movesPlace.canonicalPath)}
              className={`inline-flex min-h-11 items-center headline text-2xl ${out}`}
              data-who-moves-link
            >
              {moves("cardTitle")}
            </Link>
            <p className="max-w-prose text-fg-secondary">{moves("cardLead")}</p>
          </section>
        )}
        {offices.length > 0 && (
          <Disclosure title={t("browseOffices")} hint={offices.length}>
            <OfficeList offices={offices} />
          </Disclosure>
        )}
        {directory && (
          <Disclosure
            title={t("browseOffices")}
            hint={t("allOffices", { count: ZURICH_OFFICES.length })}
          >
            <div className="space-y-3">
              {officesByLevel().map(({ level, offices }) => (
                <Disclosure key={level} title={t(`level.${level}`)} hint={offices.length}>
                  <OfficeList offices={offices} />
                </Disclosure>
              ))}
            </div>
          </Disclosure>
        )}
        {directory && (
          <Disclosure title={t("digital.title")}>
            <p className="max-w-prose text-fg-secondary">{t("digital.body")}</p>
          </Disclosure>
        )}
        <section className="space-y-3 text-sm text-fg-secondary">
          <p>
            <Link href={placeHref(record.path)} className={out}>
              {t("place", { place: textIn(record.place, locale) })}
            </Link>
          </p>
          <p className="text-xs text-fg-tertiary">
            {directory && (
              <>
                {t("source", { date: ZURICH_READ_ON })}{" "}
                <a href={DIRECTORY_PAGE} className={out} rel="noopener">
                  zh.ch
                </a>
                ,{" "}
                <a href={REGISTER_PAGE} className={out} rel="noopener">
                  stadt-zuerich.ch
                </a>
                .{" "}
              </>
            )}
            {t("notOfficial")}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={out}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
