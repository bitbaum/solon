import { LineChart } from "@bitbaum/chartkit/react";
import type { useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import type { Metric } from "@/lib/config/places/schema";
import type { StatisticSearch } from "@/lib/config/statistics/searches";
import { DEFAULT_CATEGORY, proposeHref } from "@/lib/domain/proposal-draft";
import { PLAIN } from "@/lib/config/statistics/plain";
import { cite } from "@/lib/i18n/config-catalog";
import { localized } from "@/lib/places/place-view";
import { eventsHref } from "@/lib/statistics/event-page";
import {
  chartValue,
  digitsFor,
  eventPath,
  metricPath,
  metricSlug,
  pointSource,
  sourcesOf,
  withinYears,
} from "@/lib/statistics/present";
import type { EventRow, LinkedAct, PlaceSeries } from "@/lib/statistics/read";
import type { EnforcementBody } from "@/lib/statistics/records";
import type { ViewSpec } from "@/lib/statistics/views";
import EnforcementList from "./enforcement-list";
import MetricMap from "./metric-map";
import MetricHeadline from "./metric-headline";
import PlaceChooser from "./place-chooser";
import MetricRanking, { rankRows } from "./metric-ranking";
import Disclosure from "./disclosure";
import QualityPanel from "./quality-panel";
import ExplainPanel from "./explain-panel";
import SanityPanel from "./sanity-panel";
import SearchRecord from "./search-record";
import { buildBrief } from "@/lib/statistics/brief";
import type { SanityFinding } from "@/lib/statistics/sanity";
import LawLinks from "./law-links";
import {
  formatDay,
  publishersText,
  unitLabel,
  withUnit,
  type MetricViewProps,
  type StatisticsTranslator,
} from "./shared";

const inYears = (year: number, years: MetricViewProps["years"]) =>
  (years.from === null || year >= years.from) && (years.to === null || year <= years.to);

/** Years as a reader writes them: runs joined ("1995–2019, 2021"). */
function yearsText(list: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const y of list) {
    const last = runs.at(-1);
    if (last && y === last[1] + 1) last[1] = y;
    else runs.push([y, y]);
  }
  return runs.map(([a, b]) => (a === b ? String(a) : `${a}–${b}`)).join(", ");
}

/**
 * One statistic (/statistics/[metric]), as one question: what is the figure
 * for this place, how does it compare, and where does it come from. The
 * figure leads; then where every place stands, in words and on the globe;
 * then the place year by year, beside the law's changes; then the source of
 * every number. What only a careful reader needs (what the series covers,
 * the checks on it, an AI explanation) is closed until asked for. Every
 * figure opens the publisher's page it was read from.
 */
export default function MetricView(props: MetricViewProps) {
  const { metric, locale, all, shown, years, acts, events, spec, selfUrl, mapValues, t } = props;
  const label = localized(metric.label, locale);
  const statistic = metric.statistic!;
  const plain = PLAIN[metric.key];
  const unit = unitLabel(metric, t);
  const series = shown.map((s) => ({
    id: s.code,
    label: s.name,
    points: s.points
      .filter((p) => inYears(p.year, years))
      .map((p) => ({
        x: String(p.year),
        y: chartValue(metric, p.value),
        href: pointSource(s, p).page,
        // The publisher's own word that the figure will be revised or is not an observation.
        preliminary: p.quality !== "normal",
      })),
  }));
  const actName = (a: LinkedAct) => a.title ?? `${a.link.act.authority} ${a.link.act.value}`;
  // The days a linked act changed, in the years drawn; events are listed on their own below.
  const timeline = acts.flatMap((a) =>
    a.versions
      .filter((day) => inYears(Number(day.slice(0, 4)), years))
      .map((day) => ({
        date: day,
        key: `${a.recordKey} ${day}`,
        label: t("metric.versionInForce", { act: actName(a) }),
        href: a.actId ? getPathname({ href: `/law/${a.actId}`, locale }) : a.link.evidence[0]!.url,
      })),
  );
  timeline.sort((a, b) => a.date.localeCompare(b.date));
  const facts = buildBrief(
    {
      metric,
      shown,
      years,
      events,
      sanity: props.sanity,
      thisYear: new Date().getUTCFullYear(),
      per100k: t("units.per_100k"),
    },
    locale,
  );

  // The headline, the ranking and the map speak of the years asked for, like the line does.
  const inRange = withinYears(all, spec);
  const focus = spec.places.length > 0 ? withinYears(shown, spec) : [];
  const focusCodes = new Set(focus.map((s) => s.code));
  const rows = rankRows(metric, inRange);
  // The figures behind every number on this page, for the places chosen (or all) and years shown.
  const dataHref = (format: "csv" | "json") => {
    const q = new URLSearchParams({ format, locale });
    for (const s of focus) q.append("p", s.code);
    if (spec.from !== null) q.set("from", String(spec.from));
    if (spec.to !== null) q.set("to", String(spec.to));
    return `/api/v1/statistics/data/${metricSlug(metric.key)}?${q}`;
  };
  const digits = digitsFor(metric, all);
  // With a place chosen every doubt is about what is drawn and stands above it; with none, a line
  // for each of 200 places' short series would bury the page, so those wait in "More".
  const perPlace = (f: SanityFinding) => f.kind === "short_series" || f.kind === "constant_series";
  const upFront = props.sanity.filter((f) => focus.length > 0 || !perPlace(f));
  const later = props.sanity.filter((f) => focus.length === 0 && perPlace(f));
  const searches = props.searches ?? [];
  const placeOptions = [...all].sort((a, b) => a.name.localeCompare(b.name, locale));
  const yearsKept: [string, string][] = [
    ...(spec.from !== null ? ([["from", String(spec.from)]] as [string, string][]) : []),
    ...(spec.to !== null ? ([["to", String(spec.to)]] as [string, string][]) : []),
  ];
  /** This page for one place, or for all of them, over the same years. */
  const placeHref = (code: string | null) => {
    const q = new URLSearchParams([...(code ? [["p", code]] : []), ...yearsKept]);
    return `${metricPath(metric.key)}${q.size > 0 ? `?${q}` : ""}`;
  };
  const lawFound = acts.length > 0;
  const enforcementFound = props.enforcement.length > 0;
  const h2 = "text-xl font-semibold text-fg-primary";

  return (
    <PageLayout
      title={label}
      kicker={t("kicker")}
      description={localized(statistic.definition, locale)}
    >
      <div className="max-w-5xl space-y-12">
        {props.banner}

        <SanityPanel findings={upFront} t={t} />

        <div className="space-y-4">
          <PlaceChooser
            options={[
              { code: "", name: t("metric.pickAll"), href: placeHref(null) },
              ...placeOptions.map((s) => ({
                code: s.code,
                name: s.name,
                href: placeHref(s.code),
              })),
            ]}
            chosen={focus.length === 1 ? focus[0]!.code : focus.length === 0 ? "" : null}
            name="p"
            keep={yearsKept}
            texts={{
              label: t("metric.pickLabel"),
              show: t("metric.apply"),
              placeholder: t("index.placeSearch"),
              none: t("index.placeNone"),
            }}
          />
          {focus.length > 0 && (
            <Link
              href={placeHref(null)}
              className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline"
            >
              {t("metric.pickAll")}
            </Link>
          )}

          <MetricHeadline
            data={dataHref("csv")}
            metric={metric}
            focus={focus}
            all={inRange}
            rows={rows}
            unit={unit}
            digits={digits}
            locale={locale}
            t={t}
          />

          {plain && (
            <section
              aria-label={t("metric.plainTitle")}
              className="grid gap-4 rounded-surface border border-default bg-surface-base p-5 sm:grid-cols-2"
            >
              <div>
                <h2 className="mb-1 text-sm font-semibold text-fg-primary">
                  {t("metric.plainTitle")}
                </h2>
                <p className="text-fg-secondary">{localized(plain.plain, locale)}</p>
              </div>
              <div id="careful" className="scroll-mt-24">
                <h2 className="mb-1 text-sm font-semibold text-fg-primary">
                  {t("metric.carefulTitle")}
                </h2>
                <p className="text-fg-secondary">{localized(plain.careful, locale)}</p>
              </div>
            </section>
          )}

          {(searches.length > 0 || (focus.length === 0 && (props.asked ?? []).length > 0)) && (
            <div className="space-y-4">
              <p className="rounded-surface border border-default bg-surface-base p-5 text-fg-secondary">
                {t("metric.noSeries")}{" "}
                <a href={statistic.series.url} className="underline" rel="noopener">
                  {t("metric.sourceSeries")}
                </a>
              </p>
              {searches.map((record) => {
                const place = localized(record.placeName, locale);
                return (
                  <SearchRecord
                    key={record.place}
                    view={{
                      title: t("metric.searchTitle", { place }),
                      intro: t("metric.searchIntro", {
                        date: formatDay(record.checkedOn, locale),
                        place,
                      }),
                      openLabel: t("metric.searchOpen"),
                      rows: record.looked.map((l) => ({
                        publisher: cite(l.publisher, locale),
                        result: t(`metric.searchResult.${l.result}`, { place }),
                        note: localized(l.note, locale),
                        url: l.url,
                      })),
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {rows.length > 0 && (
          <section id="ranking" className="scroll-mt-20 space-y-4">
            <h2 className={h2}>
              {focus.length === 1
                ? t("metric.compareTitle", { place: focus[0]!.name })
                : t("metric.compareTitleAll")}
            </h2>
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
              <MetricRanking
                rows={rows}
                focus={focusCodes}
                unit={unit}
                digits={digits}
                locale={locale}
                t={t}
              />
              {mapValues.length > 0 && (
                <MetricMap
                  values={mapValues.map((v) => ({
                    ...v,
                    text: withUnit(chartValue(metric, v.value), unit, locale, digits),
                  }))}
                  label={t("metric.mapLabel", { metric: label })}
                  legend={{
                    low: t("metric.mapLow"),
                    high: t("metric.mapHigh"),
                    none: t("metric.mapNone"),
                    caption: t("metric.mapCaption", { metric: unit ? `${label}, ${unit}` : label }),
                  }}
                  texts={{ open: t("metric.mapOpen") }}
                />
              )}
            </div>
          </section>
        )}

        {focus.length > 0 && series.some((s) => s.points.length > 0) && (
          <section className="space-y-4">
            <h2 className={h2}>{t("metric.overTimeTitle")}</h2>
            <LineChart
              series={series}
              unit={unit}
              locale={locale}
              numbers={t("metric.numbers")}
              preliminaryLabel={t("metric.preliminary")}
              caption={t("metric.chartCaption", {
                metric: unit ? `${label}, ${unit}` : label,
                publisher: publishersText(metric, shown, locale),
              })}
            />
            <p className="text-sm text-fg-tertiary">{t("metric.caveat")}</p>
            {timeline.length > 0 && (
              <Disclosure title={t("metric.versionsTitle", { count: timeline.length })}>
                <ul className="divide-y divide-subtle">
                  {timeline.map((v) => (
                    <li key={v.key}>
                      <a
                        href={v.href}
                        className="flex min-h-11 flex-wrap items-center gap-x-3 py-1 text-fg-primary hover:underline"
                      >
                        <span className="tabular-nums text-fg-tertiary">
                          {formatDay(v.date, locale)}
                        </span>
                        {v.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Disclosure>
            )}
          </section>
        )}

        <Disclosure title={t("metric.compareMore")} hint={t("metric.compareMoreHint")}>
          <form method="get" className="space-y-4">
            <fieldset className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              <legend className="mb-2 font-semibold text-fg-primary">
                {t("metric.placesLegend")}
              </legend>
              {placeOptions.map((s) => (
                <label key={s.code} className="flex min-h-11 items-center gap-2 text-fg-primary">
                  <input
                    type="checkbox"
                    name="p"
                    value={s.code}
                    defaultChecked={focusCodes.has(s.code)}
                  />
                  {s.name}
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col text-sm text-fg-secondary">
                {t("metric.fromLabel")}
                <input
                  name="from"
                  type="number"
                  defaultValue={years.from ?? ""}
                  className="field min-h-11 w-28"
                />
              </label>
              <label className="flex flex-col text-sm text-fg-secondary">
                {t("metric.toLabel")}
                <input
                  name="to"
                  type="number"
                  defaultValue={years.to ?? ""}
                  className="field min-h-11 w-28"
                />
              </label>
              <button type="submit" className="btn-secondary min-h-11">
                {t("metric.apply")}
              </button>
            </div>
          </form>
        </Disclosure>

        {events.length > 0 && (
          <section className="space-y-3">
            <h2 className={h2}>{t("metric.eventsTitle")}</h2>
            <p className="text-sm text-fg-secondary">{t("metric.eventsIntro")}</p>
            <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
              {events.map((e) => (
                <li
                  key={e.recordKey}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="min-w-0">
                    <span className="block text-sm text-fg-tertiary">
                      {e.placeName} · {t(`event.categories.${e.body.category}`)} ·{" "}
                      {formatDay(e.body.on, locale)}
                    </span>
                    <span className="block font-medium text-fg-primary">
                      {localized(e.body.title, locale)}
                    </span>
                  </span>
                  <Link href={eventPath(e.body.slug)} className="btn-secondary min-h-11 shrink-0">
                    {t("metric.eventOpen")}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={eventsHref(
                {
                  place: shown.length === 1 ? shown[0]!.code.toUpperCase() : "",
                  kind: "",
                  series: metric.key,
                  decade: "",
                  page: 1,
                },
                1,
              )}
              className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline"
            >
              {props.eventsTotal > events.length
                ? t("metric.eventsAllCount", { count: props.eventsTotal })
                : t("metric.eventsAll")}
            </Link>
          </section>
        )}

        {lawFound && <LawLinks {...props} label={label} />}
        {enforcementFound && <EnforcementList {...props} label={label} />}

        <section className="space-y-3">
          <h2 className={h2}>{t("metric.sourcesTitle")}</h2>
          <ul className="divide-y divide-subtle rounded-surface border border-default bg-surface-base text-sm">
            {focus.flatMap((s) =>
              sourcesOf(s).map(({ source, years: supplied }) => (
                <li
                  key={`${s.code} ${source.key} ${source.retrievedAt} ${source.url ?? ""}`}
                  className="flex flex-wrap items-center gap-x-3 px-4 py-2 text-fg-secondary"
                >
                  <span>
                    {t("metric.sourceRow", {
                      place: s.name,
                      publisher: cite(source.publisher, locale),
                      date: formatDay(source.retrievedAt, locale),
                    })}{" "}
                    ({yearsText(supplied)})
                  </span>
                  <a
                    href={source.page}
                    className="inline-flex min-h-11 items-center font-medium text-fg-primary underline"
                    rel="noopener"
                  >
                    {t("metric.sourceLink")}
                  </a>
                  {source.url && (
                    <a
                      href={source.url}
                      className="inline-flex min-h-11 items-center underline"
                      rel="noopener"
                    >
                      {t("metric.rawLink")}
                    </a>
                  )}
                </li>
              )),
            )}
            <li className="flex flex-wrap items-center gap-x-3 px-4 py-2 text-fg-secondary">
              <span className="wrap-anywhere">
                {statistic.series.read === "national"
                  ? t("metric.publisherNational", { term: statistic.series.code })
                  : t("metric.publisher", {
                      publisher: cite(statistic.series.publisher, locale),
                      code: statistic.series.code,
                    })}
              </span>
              <a
                href={statistic.series.url}
                className="inline-flex min-h-11 items-center font-medium text-fg-primary underline"
                rel="noopener"
              >
                {t("metric.sourceSeries")}
              </a>
            </li>
          </ul>
          {rows.length > focus.length && (
            <p className="text-sm text-fg-tertiary">{t("metric.sourcesEach")}</p>
          )}
          <p className="flex flex-wrap items-center gap-x-4 text-sm text-fg-secondary">
            <span>{t("metric.dataIntro")}</span>
            <a
              href={dataHref("csv")}
              download
              className="inline-flex min-h-11 items-center font-medium text-fg-primary underline"
            >
              {t("metric.dataCsv")}
            </a>
            <a
              href={dataHref("json")}
              className="inline-flex min-h-11 items-center font-medium text-fg-primary underline"
            >
              {t("metric.dataJson")}
            </a>
          </p>
        </section>

        <Disclosure title={t("metric.moreTitle")} hint={t("metric.moreHint")}>
          {statistic.scope && (
            <p className="text-fg-secondary">
              <span className="font-semibold text-fg-primary">{t("metric.scopeLabel")}</span>{" "}
              {localized(statistic.scope, locale)}
            </p>
          )}
          <SanityPanel findings={later} t={t} />
          {focus.length > 0 && <QualityPanel shown={focus} t={t} />}
          {!lawFound && <LawLinks {...props} label={label} />}
          {!enforcementFound && <EnforcementList {...props} label={label} />}
          {focus.length === 0 && <p className="text-fg-tertiary">{t("metric.caveat")}</p>}
          <ExplainPanel
            facts={facts}
            locale={locale}
            t={t}
            subject={{
              kind: "metric",
              metric: metric.key,
              places: spec.places,
              ...(spec.from !== null ? { from: String(spec.from) } : {}),
              ...(spec.to !== null ? { to: String(spec.to) } : {}),
            }}
          />
        </Disclosure>

        <section className="space-y-3">
          <h2 className={h2}>{t("metric.saveTitle")}</h2>
          <p className="text-sm text-fg-secondary">{t("metric.saveHint")}</p>
          <form method="post" action="/api/v1/statistics/views" className="flex flex-wrap gap-3">
            <input type="hidden" name="spec" value={JSON.stringify(spec)} />
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="btn-primary min-h-11">
              {t("metric.save")}
            </button>
            <Link
              href={proposeHref({
                category: DEFAULT_CATEGORY,
                title: t("metric.suggestLawTitle", { metric: label }),
                body: t("metric.suggestLawBody", { url: selfUrl }),
              })}
              className="btn-secondary min-h-11"
            >
              {t("metric.suggestLaw")}
            </Link>
          </form>
        </section>
      </div>
    </PageLayout>
  );
}
