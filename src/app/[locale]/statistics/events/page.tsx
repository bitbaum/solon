import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import EventsIndex from "@/components/statistics/events-index";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { findStatistic } from "@/lib/statistics/present";
import { localized } from "@/lib/places/place-view";
import {
  decadesOf,
  EVENTS_PER_PAGE,
  eventsQuery,
  parseEventsFilter,
} from "@/lib/statistics/event-page";
import { countEvents, eventFacets, loadEvents } from "@/lib/statistics/read";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{
  place?: string;
  kind?: string;
  series?: string;
  decade?: string;
  page?: string;
}>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return { title: t("events.metaTitle"), description: t("events.metaDescription") };
}

/** Every law event with its numbers, newest decision first. */
export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const filter = parseEventsFilter(await searchParams);
  const query = eventsQuery(filter);
  const [events, total, facets] = await Promise.all([
    loadEvents(db, placesConfig, locale, query),
    countEvents(db, query),
    eventFacets(db, placesConfig, locale),
  ]);
  const metric = filter.series ? findStatistic(placesConfig, filter.series) : undefined;
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return (
    <EventsIndex
      events={events}
      total={total}
      pages={Math.max(1, Math.ceil(total / EVENTS_PER_PAGE))}
      places={facets.places}
      decades={decadesOf(facets.years)}
      filter={filter}
      seriesLabel={metric ? localized(metric.label, locale) : null}
      locale={locale}
      t={t}
    />
  );
}
