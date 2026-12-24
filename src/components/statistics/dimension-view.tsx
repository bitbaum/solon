import { LineChart } from "@bitbaum/chartkit/react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { cite } from "@/lib/i18n/config-catalog";
import { localized } from "@/lib/places/place-view";
import { DIMENSION_LAYERS } from "@/lib/statistics/dimensions";
import type { loadDimensionPage } from "@/lib/statistics/dimension-page";
import {
  chartValue,
  digitsFor,
  latestPoint,
  metricPath,
  pointSource,
} from "@/lib/statistics/present";
import Disclosure from "./disclosure";
import { excerpt, rankRows, Rows } from "./metric-ranking";
import PlaceChooser from "./place-chooser";
import { formatFigure, unitLabel, withUnit, type StatisticsTranslator } from "./shared";
import AssessmentSection from "./assessment-section";
import { buildDimensionBrief } from "@/lib/statistics/dimension-brief";
import ExplainPanel from "./explain-panel";
import SanityPanel from "./sanity-panel";
import ScatterPlot from "./scatter-plot";

type Page = NonNullable<Awaited<ReturnType<typeof loadDimensionPage>>>;

/**
 * One dimension in three layers (/statistics/dimension/<key>): what the law says,
 * what happens in practice and what results, each with its own measures and none
 * collapsed into a score; a law-versus-practice scatter of any two of them with the
 * gap between; and one place's measures over time. A layer with no series says what
 * would fill it.
 */
export default function DimensionView({
  page,
  locale,
  selfUrl,
  t,
}: {
  page: Page;
  locale: Locale;
  selfUrl: string;
  t: StatisticsTranslator;
}) {
  const {
    dimension,
    sanity,
    measures,
    coded,
    x,
    y,
    points,
    gaps,
    sameUnit,
    places,
    place,
    timeMeasures,
  } = page;
  const name = (m: { metric: Page["measures"][number]["metric"] }) => {
    const unit = unitLabel(m.metric, t);
    return `${localized(m.metric.label, locale)}${unit ? `, ${unit}` : ""}`;
  };
  const fmt = (m: Page["measures"][number], v: number) =>
    formatFigure(chartValue(m.metric, v), locale, digitsFor(m.metric, m.series));
  const placeName = places.find((p) => p.code === place)?.name ?? "";
  const focus = new Set(place ? [place] : []);
  const pair: [string, string][] = [
    ...(x ? ([["x", x.metric.key]] as [string, string][]) : []),
    ...(y ? ([["y", y.metric.key]] as [string, string][]) : []),
  ];
  /** The chosen place's latest figure, opening the publisher's page, or that there is none. */
  const figureOf = (m: Page["measures"][number]) => {
    const s = m.series.find((z) => z.code === place);
    const p = s ? latestPoint(s) : null;
    if (!s || !p) return t("index.placeNoFigureShort", { place: placeName });
    return (
      <a
        href={pointSource(s, p).page}
        rel="noopener"
        title={t("metric.checkFigure")}
        className="inline-flex min-h-11 items-center gap-2 tabular-nums underline decoration-dotted underline-offset-4"
      >
        <span className="text-lg font-semibold text-fg-primary">
          {withUnit(
            chartValue(m.metric, p.value),
            unitLabel(m.metric, t),
            locale,
            digitsFor(m.metric, m.series),
          )}
        </span>
        <span className="text-xs text-fg-tertiary">
          {placeName}, {p.year}
        </span>
      </a>
    );
  };
  return (
    <PageLayout
      title={localized(dimension.label, locale)}
      kicker={t("dimension.kicker")}
      description={localized(dimension.summary, locale)}
    >
      <div className="max-w-5xl space-y-12">
        <p className="text-sm text-fg-tertiary">
          {t("dimension.author", {
            version: dimension.version,
            author: cite(dimension.author, locale),
          })}
        </p>

        <SanityPanel findings={sanity} t={t} />

        {place && (
          <PlaceChooser
            options={places.map((p) => ({
              ...p,
              href: `/statistics/dimension/${dimension.key}?${new URLSearchParams([...pair, ["p", p.code]])}`,
            }))}
            chosen={place}
            name="p"
            keep={pair}
            texts={{
              label: t("metric.pickLabel"),
              show: t("metric.apply"),
              placeholder: t("index.placeSearch"),
              none: t("index.placeNone"),
            }}
          />
        )}

        <section className="grid gap-4 md:grid-cols-3">
          {DIMENSION_LAYERS.map((layer) => {
            const here = measures.filter((m) => m.layer === layer);
            const hereCoded = coded.filter((c) => c.layer === layer);
            const spec = dimension.layers[layer];
            return (
              <div
                key={layer}
                className="min-w-0 space-y-3 rounded-surface border border-default bg-surface-base p-5"
              >
                <h2 className="text-lg font-semibold text-fg-primary">
                  {t(`dimension.layers.${layer}`)}
                </h2>
                <p className="text-sm text-fg-secondary">{t(`dimension.layerMeaning.${layer}`)}</p>
                {here.length === 0 && hereCoded.length === 0 ? (
                  <p className="rounded-surface border border-default bg-surface-raised p-3 text-sm text-fg-secondary">
                    <span className="font-semibold text-fg-primary">{t("dimension.noSeries")}</span>{" "}
                    {spec.wanted ? localized(spec.wanted, locale) : ""}
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {hereCoded.map(({ rubric, rows }) => (
                      <li key={rubric.key} className="space-y-1">
                        <span className="font-medium text-fg-primary">
                          {localized(rubric.label, locale)}
                        </span>
                        <p className="text-sm text-fg-secondary">
                          {rows
                            .map((r) => {
                              const point = rubric.scale.find((p) => p.value === r.body.value);
                              return `${r.placeName} ${r.body.value}${point ? ` (${localized(point.label, locale)})` : ""}`;
                            })
                            .join(" · ")}
                        </p>
                      </li>
                    ))}
                    {here.map((m) => (
                      <li key={m.metric.key} className="space-y-1">
                        <Link
                          href={metricPath(m.metric.key)}
                          className="font-medium text-fg-primary underline"
                        >
                          {localized(m.metric.label, locale)}
                        </Link>
                        <p className="text-sm text-fg-secondary">{figureOf(m)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </section>

        <AssessmentSection coded={coded} selfUrl={selfUrl} locale={locale} t={t} />

        {measures.length >= 1 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg-primary">{t("dimension.rankedTitle")}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {measures.map((m) => {
                const rows = rankRows(m.metric, m.series);
                return (
                  <div key={m.metric.key} className="min-w-0 space-y-2">
                    <h3 className="font-semibold text-fg-primary">
                      {localized(m.metric.label, locale)}{" "}
                      <span className="text-sm font-normal text-fg-tertiary">
                        {t(`dimension.layers.${m.layer}`)}
                      </span>
                    </h3>
                    <div className="rounded-surface border border-default bg-surface-base">
                      <Rows
                        rows={excerpt(rows, focus)}
                        focus={focus}
                        unit={unitLabel(m.metric, t)}
                        digits={digitsFor(m.metric, m.series)}
                        locale={locale}
                        t={t}
                      />
                    </div>
                    <Link
                      href={`${metricPath(m.metric.key)}#ranking`}
                      className="inline-flex min-h-11 items-center text-sm text-fg-primary underline"
                    >
                      {t("metric.rankAll", { count: rows.length })}
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {x && y && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg-primary">{t("dimension.gapTitle")}</h2>
            <form
              method="get"
              className="flex flex-wrap items-end gap-4 rounded-surface border border-default bg-surface-base p-5"
            >
              {(["x", "y"] as const).map((axis) => (
                <label
                  key={axis}
                  className="flex min-w-64 flex-1 flex-col gap-1 text-sm text-fg-secondary"
                >
                  {t(`compare.${axis}Label`)}
                  <select
                    name={axis}
                    defaultValue={(axis === "x" ? x : y).metric.key}
                    className="field"
                  >
                    {measures.map((m) => (
                      <option key={m.metric.key} value={m.metric.key}>
                        {localized(m.metric.label, locale)} ({t(`dimension.layers.${m.layer}`)})
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              {place && <input type="hidden" name="p" value={place} />}
              <button type="submit" className="btn-secondary min-h-11">
                {t("compare.show")}
              </button>
            </form>
            {points.length > 0 ? (
              <ScatterPlot
                points={points}
                xLabel={name(x)}
                yLabel={name(y)}
                fx={(v) => fmt(x, v)}
                fy={(v) => fmt(y, v)}
                focus={place}
                tableTitle={t("compare.tableTitle")}
                hrefOf={(p) => `${metricPath(x.metric.key)}?p=${p.code}`}
                caption={t("dimension.gapCaption", {
                  x: localized(x.metric.label, locale),
                  y: localized(y.metric.label, locale),
                })}
                columns={{ place: t("event.colPlace"), year: t("metric.mapColYear") }}
              />
            ) : (
              <p className="rounded-surface border border-default bg-surface-base p-5 text-fg-secondary">
                {t("compare.empty")}
              </p>
            )}
            {sameUnit && gaps.length > 0 && (
              <Disclosure title={t("dimension.gapOpen")}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="mb-2 text-left text-fg-secondary">
                      {t("dimension.gapTable", {
                        y: localized(y.metric.label, locale),
                        x: localized(x.metric.label, locale),
                      })}
                    </caption>
                    <thead>
                      <tr className="text-left text-fg-tertiary">
                        <th className="py-1 pr-4 font-normal">{t("event.colPlace")}</th>
                        <th className="py-1 pr-4 text-right font-normal">{t("dimension.gap")}</th>
                        <th className="py-1 text-right font-normal">{t("metric.mapColYear")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...gaps]
                        .sort((a, b) => Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0))
                        .map((g) => (
                          <tr key={g.code} className="border-t border-subtle">
                            <th
                              scope="row"
                              className="py-1 pr-4 text-left font-normal text-fg-primary"
                            >
                              {g.name}
                            </th>
                            <td className="py-1 pr-4 text-right tabular-nums">
                              {g.gap === null ? "—" : `${g.gap > 0 ? "+" : ""}${fmt(x, g.gap)}`}
                            </td>
                            <td className="py-1 text-right tabular-nums text-fg-tertiary">
                              {g.year}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  <p className="pt-2 text-xs text-fg-tertiary">{t("dimension.gapNote")}</p>
                </div>
              </Disclosure>
            )}
          </section>
        )}

        {place && timeMeasures.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-fg-primary">{t("dimension.timeTitle")}</h2>
            <LineChart
              locale={locale}
              numbers={t("metric.numbers")}
              unit={x ? unitLabel(x.metric, t) : ""}
              preliminaryLabel={t("metric.preliminary")}
              series={timeMeasures.flatMap((m) => {
                const s = m.series.find((z) => z.code === place);
                return s
                  ? [
                      {
                        id: m.metric.key,
                        label: `${localized(m.metric.label, locale)} (${t(`dimension.layers.${m.layer}`)})`,
                        points: s.points.map((p) => ({
                          x: String(p.year),
                          y: chartValue(m.metric, p.value),
                          href: pointSource(s, p).page,
                          preliminary: p.quality !== "normal",
                        })),
                      },
                    ]
                  : [];
              })}
              caption={t("dimension.timeCaption", {
                place: placeName,
              })}
            />
            <p className="text-sm text-fg-tertiary">{t("dimension.timeNote")}</p>
          </section>
        )}

        <p className="text-sm text-fg-tertiary">{t("dimension.caveat")}</p>

        <ExplainPanel
          facts={buildDimensionBrief(page, locale, t("units.per_100k"))}
          locale={locale}
          t={t}
          subject={{
            kind: "dimension",
            dimension: dimension.key,
            ...(x ? { x: x.metric.key } : {}),
            ...(y ? { y: y.metric.key } : {}),
          }}
        />
      </div>
    </PageLayout>
  );
}
