import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { localized } from "@/lib/places/place-view";
import { EVENT_CATEGORIES } from "@/lib/statistics/records";
import { eventsHref, type EventsFilter } from "@/lib/statistics/event-page";
import { eventPath } from "@/lib/statistics/present";
import type { EventRow } from "@/lib/statistics/read";
import { formatDay, type StatisticsTranslator } from "./shared";

interface EventsIndexProps {
  /** One page of the events that match. */
  events: EventRow[];
  /** How many match in all. */
  total: number;
  pages: number;
  places: { code: string; name: string }[];
  /** The first year of each decade that has an event, newest first. */
  decades: number[];
  filter: EventsFilter;
  /** The statistic the list is narrowed to, named for the reader. */
  seriesLabel: string | null;
  locale: Locale;
  t: StatisticsTranslator;
}

/** /statistics/events: the law events, newest decision first, narrowed by place, kind and decade, a page at a time. */
export default function EventsIndex({
  events,
  total,
  pages,
  places,
  decades,
  filter,
  seriesLabel,
  locale,
  t,
}: EventsIndexProps) {
  return (
    <PageLayout title={t("events.title")} kicker={t("kicker")} description={t("events.intro")}>
      <div className="max-w-5xl space-y-8">
        <form
          method="get"
          className="flex flex-wrap items-end gap-4 rounded-surface border border-default bg-surface-base p-5"
        >
          <label className="flex flex-col gap-1 text-sm text-fg-secondary">
            {t("events.filterPlace")}
            <select name="place" defaultValue={filter.place} className="field min-w-44">
              <option value="">{t("events.all")}</option>
              {places.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-fg-secondary">
            {t("events.filterKind")}
            <select name="kind" defaultValue={filter.kind} className="field min-w-44">
              <option value="">{t("events.all")}</option>
              {EVENT_CATEGORIES.map((k) => (
                <option key={k} value={k}>
                  {t(`event.categories.${k}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-fg-secondary">
            {t("events.filterDecade")}
            <select name="decade" defaultValue={filter.decade} className="field min-w-32">
              <option value="">{t("events.all")}</option>
              {decades.map((d) => (
                <option key={d} value={d}>
                  {t("events.decade", { from: String(d), to: String(d + 9) })}
                </option>
              ))}
            </select>
          </label>
          {filter.series && <input type="hidden" name="series" value={filter.series} />}
          <button type="submit" className="btn-secondary min-h-11">
            {t("events.apply")}
          </button>
        </form>

        <p className="mb-0 text-sm text-fg-secondary">
          {seriesLabel
            ? t("events.totalSeries", { count: total, series: seriesLabel })
            : t("events.total", { count: total })}
          {seriesLabel && (
            <>
              {" "}
              <Link href={eventsHref({ ...filter, series: "" }, 1)} className="underline">
                {t("events.clearSeries")}
              </Link>
            </>
          )}
        </p>

        {events.length === 0 ? (
          <p className="rounded-surface border border-default bg-surface-base p-6 text-fg-secondary">
            {t("events.empty")}
          </p>
        ) : (
          <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
            {events.map((e) => (
              <li
                key={e.recordKey}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <span className="min-w-0 space-y-1">
                  <span className="block text-sm text-fg-tertiary">
                    {e.placeName} · {t(`event.categories.${e.body.category}`)} ·{" "}
                    {t("events.decided", { date: formatDay(e.body.on, locale) })}
                    {e.body.effective
                      ? ` · ${t("events.effective", { date: formatDay(e.body.effective, locale) })}`
                      : ""}
                  </span>
                  <span className="block font-medium text-fg-primary">
                    {localized(e.body.title, locale)}
                  </span>
                  <span className="block text-sm text-fg-secondary">
                    {t("events.counts", {
                      votes: e.body.votes.length,
                      actors: e.body.actors.length,
                      steps: e.body.process.length,
                    })}
                  </span>
                </span>
                <Link href={eventPath(e.body.slug)} className="btn-secondary min-h-11 shrink-0">
                  {t("metric.eventOpen")}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <nav
            aria-label={t("events.pagesLabel")}
            className="flex items-center justify-between gap-4"
          >
            {filter.page > 1 ? (
              <Link href={eventsHref(filter, filter.page - 1)} className="btn-secondary min-h-11">
                {t("events.newer")}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-fg-secondary">
              {t("events.pageOf", { page: filter.page, pages })}
            </span>
            {filter.page < pages ? (
              <Link href={eventsHref(filter, filter.page + 1)} className="btn-secondary min-h-11">
                {t("events.older")}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </div>
    </PageLayout>
  );
}
