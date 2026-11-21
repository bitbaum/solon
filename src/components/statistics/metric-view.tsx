import { Timeline, type TimelineEvent } from "@bitbaum/chartkit/react";
import { UNITS } from "@/lib/config/places/units";
import type { useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import type { Metric } from "@/lib/config/places/schema";
import type { StatisticSearch } from "@/lib/config/statistics/searches";
import { DEFAULT_CATEGORY, proposeHref } from "@/lib/domain/proposal-draft";
import { PLAIN } from "@/lib/config/statistics/plain";
import { groupLine } from "@/lib/statistics/groups";
import { cite } from "@/lib/i18n/config-catalog";
import { localized } from "@/lib/places/place-view";
import {
  chartValue,
  eventPath,
  latestPoint,
  metricPath,
  metricSlug,
} from "@/lib/statistics/present";
import type { EventRow, LinkedAct, PlaceSeries } from "@/lib/statistics/read";
import type { EnforcementBody } from "@/lib/statistics/records";
import type { ViewSpec } from "@/lib/statistics/views";
import EnforcementList from "./enforcement-list";
import MetricExplorer from "./metric-explorer";
import MetricMap from "./metric-map";
import MetricHeadline from "./metric-headline";
import MetricRanking, { rankRows } from "./metric-ranking";
import Disclosure from "./disclosure";
import QualityPanel from "./quality-panel";
import RankLab from "./rank-lab";
import ExplainPanel from "./explain-panel";
import SanityPanel from "./sanity-panel";
import SearchRecord from "./search-record";
import { buildBrief } from "@/lib/statistics/brief";
import type { SanityFinding } from "@/lib/statistics/sanity";
import LawLinks from "./law-links";
import {
  figureDigits,
  formatDay,
  publishersText,
  unitLabel,
  type MetricViewProps,
  type StatisticsTranslator,
} from "./shared";

const inYears = (year: number, years: MetricViewProps["years"]) =>
  (years.from === null || year >= years.from) && (years.to === null || year <= years.to);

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
  // Every year: the explorer narrows the years itself, from the address, without a reload.
  const series = shown.map((s) => ({
    id: s.code,
    label: s.name,
    points: s.points.map((p) => ({
      x: String(p.year),
      y: chartValue(metric, p.value),
      href: s.source.page,
      // The publisher's own word that the figure will be revised or is not an observation.
      preliminary: p.quality !== "normal",
    })),
  }));
  const actName = (a: LinkedAct) => a.title ?? `${a.link.act.authority} ${a.link.act.value}`;
  const timeline: TimelineEvent[] = [
    ...acts.flatMap((a) =>
      a.versions
        .filter((day) => inYears(Number(day.slice(0, 4)), years))
        .map((day) => ({
          date: day,
          label: t("metric.versionInForce", { act: actName(a) }),
          href: a.actId
            ? getPathname({ href: `/law/${a.actId}`, locale })
            : a.link.evidence[0]!.url,
          kind: "law",
        })),
    ),
    // An event is two marks when its change begins later than its decision, and
    // each opens the event's own page: what changed, how, and who stood where.
    ...events.flatMap((e) => {
      const href = getPathname({ href: eventPath(e.body.slug), locale });
      const title = localized(e.body.title, locale);
      const marks: TimelineEvent[] = [
        { date: e.body.on, label: t("metric.eventDecided", { title }), href, kind: "event" },
      ];
      if (e.body.effective && e.body.effective !== e.body.on) {
        marks.push({
          date: e.body.effective,
          label: t("metric.eventEffective", { title }),
          href,
          kind: "event",
        });
      }
      return marks.filter((m) => inYears(Number(m.date.slice(0, 4)), years));
    }),
  ];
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

  const focus = spec.places.length > 0 ? shown : [];
  const focusCodes = new Set(focus.map((s) => s.code));
  const rows = rankRows(metric, all);
  // The figures behind every number on this page, for the places chosen (or all) and years shown.
  const dataHref = (format: "csv" | "json") => {
    const q = new URLSearchParams({ format, locale });
    for (const s of focus) q.append("p", s.code);
    if (spec.from !== null) q.set("from", String(spec.from));
    if (spec.to !== null) q.set("to", String(spec.to));
    return `/api/v1/statistics/data/${metricSlug(metric.key)}?${q}`;
  };
  // Beside the place chosen first: the median of its World Bank region and income group,
  // each point opening the figures it is the median of.
  const groupSeries =
    focus.length === 0
      ? []
      : (["region", "income"] as const).flatMap((kind) => {
          const line = groupLine(metric, all, focus[0]!.code, kind);
          if (!line) return [];
          const figures = (year: number) => {
            const q = new URLSearchParams({
              format: "csv",
              locale,
              from: String(year),
              to: String(year),
            });
            for (const code of line.members) q.append("p", code);
            return `/api/v1/statistics/data/${metricSlug(metric.key)}?${q}`;
          };
          return [
            {
              id: `group:${kind}`,
              label: t("metric.groupMedian", {
                group: t(`groups.${kind}.${line.id}` as "groups.region.ECS"),
              }),
              colour: kind === "region" ? 3 : 6,
              points: line.points.map((p) => ({
                x: String(p.year),
                y: p.value,
                href: figures(p.year),
              })),
            },
          ];
        });
  const digits = figureDigits(rows.map((r) => r.value));
  const withheld = props.sanity.filter((f) => f.severity === "withheld");
  const warnings = props.sanity.filter((f) => f.severity !== "withheld");
  const searches = props.searches ?? [];
  const placeOptions = [...all].sort((a, b) => a.name.localeCompare(b.name, locale));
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

        <SanityPanel findings={withheld} t={t} />

        <div className="space-y-4">
          <form method="get" className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-fg-secondary sm:flex-none">
              {t("metric.pickLabel")}
              <select
                name="p"
                defaultValue={focus[0]?.code ?? ""}
                className="field min-h-11 sm:min-w-64"
              >
                <option value="">{t("metric.pickAll")}</option>
                {placeOptions.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-secondary min-h-11">
              {t("metric.apply")}
            </button>
          </form>

          <MetricHeadline
            data={dataHref("csv")}
            metric={metric}
            focus={focus}
            all={all}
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
                <p className="mb-0 text-fg-secondary">{localized(plain.plain, locale)}</p>
              </div>
              <div>
                <h2 className="mb-1 text-sm font-semibold text-fg-primary">
                  {t("metric.carefulTitle")}
                </h2>
                <p className="mb-0 text-fg-secondary">{localized(plain.careful, locale)}</p>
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
                  values={
                    focus.length === 0
                      ? mapValues
                      : // With a place chosen, a tap adds the country to the comparison.
                        mapValues.map((v) => {
                          // Each value links to its own place's view: `?p=<code>`.
                          const code = new URLSearchParams(v.href.split("?")[1] ?? "").get("p");
                          if (!code || focusCodes.has(code)) return v;
                          const q = new URLSearchParams();
                          for (const f of focus) q.append("p", f.code);
                          q.append("p", code);
                          return { ...v, href: `${metricPath(metric.key)}?${q}` };
                        })
                  }
                  label={t("metric.mapLabel", { metric: label })}
                  legend={{
                    low: t("metric.mapLow"),
                    high: t("metric.mapHigh"),
                    none: t("metric.mapNone"),
                    caption: t("metric.mapCaption", { metric: unit ? `${label}, ${unit}` : label }),
                  }}
                  texts={{ open: focus.length === 0 ? t("metric.mapOpen") : t("metric.mapAdd") }}
                />
              )}
            </div>
            {focus.length === 1 && (
              <Disclosure title={t("metric.lab.title")} hint={t("metric.lab.hint")}>
                <RankLab
                  focus={{ code: focus[0]!.code, name: focus[0]!.name }}
                  locale={locale}
                  series={all.map((s) => ({
                    code: s.code,
                    name: s.name,
                    points: s.points.map(
                      (p) =>
                        [p.year, chartValue(metric, p.value), p.quality === "normal"] as [
                          number,
                          number,
                          boolean,
                        ],
                    ),
                  }))}
                  texts={{
                    title: t("metric.lab.title"),
                    intro: t("metric.lab.intro"),
                    finalOnly: t("metric.lab.finalOnly"),
                    sameYear: t("metric.lab.sameYear", { year: "{year}" }),
                    latest: t("metric.lab.latest"),
                    yearLabel: t("metric.lab.yearLabel"),
                    lowestFirst: t("metric.lab.lowestFirst"),
                    result: t("metric.lab.result", {
                      place: "{place}",
                      rank: "{rank}",
                      of: "{of}",
                    }),
                    resultNone: t("metric.lab.resultNone", { place: "{place}" }),
                    left: t("metric.lab.left", { left: "{left}", rank: "{rank}", of: "{of}" }),
                    sameAsPage: t("metric.lab.sameAsPage"),
                  }}
                />
              </Disclosure>
            )}
          </section>
        )}

        {focus.length > 0 && series.some((s) => s.points.length > 0) && (
          <section className="space-y-4">
            <h2 className={h2}>{t("metric.overTimeTitle")}</h2>
            {groupSeries.length > 0 && (
              <p className="mb-0 text-sm text-fg-secondary">
                {t("metric.groupNote", { place: focus[0]!.name })}
              </p>
            )}
            <MetricExplorer
              series={[...series, ...groupSeries]}
              defaultHidden={
                groupSeries.some((g) => g.id === "group:income") ? ["group:income"] : []
              }
              unit={unit}
              changeUnit={UNITS[metric.unit].percent ? t("metric.changeUnitPercent") : unit}
              locale={locale}
              preliminaryLabel={t("metric.preliminary")}
              numbers={t("metric.numbers")}
              caption={t("metric.chartCaption", {
                metric: label,
                unit,
                publisher: publishersText(metric, shown, locale),
              })}
              texts={{
                series: t("metric.exploreSeries"),
                from: t("metric.exploreFrom"),
                to: t("metric.exploreTo"),
                mode: t("metric.exploreMode"),
                value: t("metric.exploreValue"),
                change: t("metric.exploreChange", { period: "{period}" }),
                reset: t("metric.exploreReset"),
                lastSeries: t("metric.exploreLast"),
              }}
              add={{
                label: t("metric.exploreAdd"),
                options: placeOptions
                  .filter((o) => !focusCodes.has(o.code))
                  .map((o) => ({ code: o.code, name: o.name })),
              }}
            />
            {timeline.length > 0 && years.from !== null && years.to !== null && (
              <>
                <Timeline
                  events={timeline}
                  locale={locale}
                  from={`${years.from}-01-01`}
                  to={`${years.to}-12-31`}
                  caption={t("metric.timelineCaption")}
                />
                <p className="mb-0 text-sm text-fg-tertiary">{t("metric.caveat")}</p>
              </>
            )}
          </section>
        )}

        {/* Ask in plain words, typed or spoken: the answer is drawn from this page's figures and cites them. */}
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
            <p className="mb-0 text-sm text-fg-secondary">{t("metric.eventsIntro")}</p>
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
              href="/statistics/events"
              className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline"
            >
              {t("metric.eventsAll")}
            </Link>
          </section>
        )}

        {lawFound && <LawLinks {...props} label={label} />}
        {enforcementFound && <EnforcementList {...props} label={label} />}

        <section className="space-y-3">
          <h2 className={h2}>{t("metric.sourcesTitle")}</h2>
          <ul className="divide-y divide-subtle rounded-surface border border-default bg-surface-base text-sm">
            {focus.map((s) => {
              const latest = latestPoint(s);
              return (
                <li
                  key={s.code}
                  className="flex flex-wrap items-center gap-x-3 px-4 py-2 text-fg-secondary"
                >
                  <span>
                    {t("metric.sourceRow", {
                      place: s.name,
                      publisher: cite(s.source.publisher, locale),
                      date: formatDay(s.source.retrievedAt.slice(0, 10), locale),
                    })}
                    {latest ? ` (${latest.year})` : ""}
                  </span>
                  <a
                    href={s.source.page}
                    className="inline-flex min-h-11 items-center font-medium text-fg-primary underline"
                    rel="noopener"
                  >
                    {t("metric.sourceLink")}
                  </a>
                  {s.source.url && (
                    <a
                      href={s.source.url}
                      className="inline-flex min-h-11 items-center underline"
                      rel="noopener"
                    >
                      {t("metric.rawLink")}
                    </a>
                  )}
                </li>
              );
            })}
            <li className="flex flex-wrap items-center gap-x-3 px-4 py-2 text-fg-secondary">
              <span className="wrap-anywhere">
                {t("metric.publisher", {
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
            <p className="mb-0 text-sm text-fg-tertiary">{t("metric.sourcesEach")}</p>
          )}
          <p className="mb-0 flex flex-wrap items-center gap-x-4 text-sm text-fg-secondary">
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
            <p className="mb-0 text-fg-secondary">
              <span className="font-semibold text-fg-primary">{t("metric.scopeLabel")}</span>{" "}
              {localized(statistic.scope, locale)}
            </p>
          )}
          <SanityPanel findings={warnings} t={t} />
          {focus.length > 0 && <QualityPanel shown={focus} t={t} />}
          {!lawFound && <LawLinks {...props} label={label} />}
          {!enforcementFound && <EnforcementList {...props} label={label} />}
          {timeline.length === 0 && <p className="mb-0 text-fg-tertiary">{t("metric.caveat")}</p>}
        </Disclosure>

        <section className="space-y-3">
          <h2 className={h2}>{t("metric.saveTitle")}</h2>
          <p className="mb-0 text-sm text-fg-secondary">{t("metric.saveHint")}</p>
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
