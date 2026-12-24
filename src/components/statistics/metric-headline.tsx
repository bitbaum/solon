import { Link } from "@/i18n/navigation";
import type { Metric } from "@/lib/config/places/schema";
import { cite } from "@/lib/i18n/config-catalog";
import { standingOf } from "@/lib/statistics/place-summary";
import { chartValue, latestPoint } from "@/lib/statistics/present";
import type { PlaceSeries } from "@/lib/statistics/read";
import type { RankRow } from "./metric-ranking";
import { formatDay, withUnit, type StatisticsTranslator } from "./shared";

const sourceLink =
  "inline-flex min-h-11 items-center font-medium text-fg-primary underline underline-offset-4";

/**
 * The answer first: the figure for each place chosen, its year and unit,
 * where it stands among every place with a figure, how it moved, and the one
 * link that shows the publisher's own number. With no place chosen, the
 * spread: the highest, the middle and the lowest place, each to be opened.
 */
export default function MetricHeadline({
  metric,
  focus,
  all,
  rows,
  unit,
  digits,
  locale,
  data,
  t,
}: {
  /** The CSV of every figure this page shows: the data behind each number. */
  data: string;
  digits: number;
  metric: Metric;
  focus: readonly PlaceSeries[];
  all: readonly PlaceSeries[];
  rows: readonly RankRow[];
  unit: string;
  locale: string;
  t: StatisticsTranslator;
}) {
  if (focus.length === 0) {
    if (rows.length === 0) return null;
    const ends = [
      { key: "highest", row: rows[0]! },
      { key: "middle", row: rows[Math.floor((rows.length - 1) / 2)]! },
      { key: "lowest", row: rows.at(-1)! },
    ] as const;
    return (
      <section className="space-y-3 rounded-surface border border-default bg-surface-raised p-5 sm:p-6">
        <p className="mb-0 text-fg-secondary">{t("metric.spreadIntro", { count: rows.length })}</p>
        <dl className="grid gap-4 sm:grid-cols-3">
          {ends.map(({ key, row }) => (
            <div key={key}>
              <dt className="text-sm text-fg-tertiary">{t(`metric.spread.${key}`)}</dt>
              <dd className="m-0">
                <span className="block text-2xl font-semibold tabular-nums text-fg-primary">
                  {withUnit(row.value, unit, locale, digits)}
                </span>
                <Link href={row.href} className={sourceLink}>
                  {row.name}, {row.year}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mb-0 text-sm text-fg-secondary">{t("metric.spreadPick")}</p>
      </section>
    );
  }
  return (
    <div className={`grid gap-4 ${focus.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {focus.map((s) => {
        const latest = latestPoint(s);
        if (!latest) return null;
        const first = s.points[0]!;
        const value = chartValue(metric, latest.value);
        const was = chartValue(metric, first.value);
        const standing = standingOf(metric, all, s.code);
        return (
          <section
            key={s.code}
            aria-label={s.name}
            className="space-y-2 rounded-surface border border-default bg-surface-raised p-5 sm:p-6"
          >
            <p className="mb-0 text-sm font-semibold uppercase tracking-wide text-fg-tertiary">
              {t("metric.headlineWhere", { place: s.name, year: latest.year })}
            </p>
            <p className="mb-0 text-5xl font-semibold tabular-nums text-fg-primary">
              {withUnit(value, unit, locale, digits)}
            </p>
            {latest.quality !== "normal" && (
              <p className="mb-0 text-sm text-fg-tertiary">
                {t(`metric.quality.${latest.quality}`)}
              </p>
            )}
            {standing && standing.of > 1 && (
              <p className="mb-0">
                <a
                  href="#ranking"
                  className="inline-flex min-h-11 items-center text-fg-primary underline decoration-dotted underline-offset-4"
                >
                  {t("metric.rank", { rank: standing.rank, of: standing.of })}
                </a>
              </p>
            )}
            {standing?.far && (
              <p className="mb-0 text-fg-primary">
                {t("index.placeFar")}{" "}
                <a href="#careful" className="underline">
                  {t("index.placeFarOpen")}
                </a>
              </p>
            )}
            {first.year < latest.year && (
              <p className="mb-0 text-fg-secondary">
                {t("metric.change", {
                  direction: value > was ? "up" : value < was ? "down" : "same",
                  value: withUnit(was, unit, locale, digits),
                  year: first.year,
                })}
              </p>
            )}
            <p className="mb-0 mt-2 border-t border-subtle pt-3 text-sm text-fg-secondary">
              {t("metric.figureSource", {
                publisher: cite(s.source.publisher, locale),
                date: formatDay(s.source.retrievedAt.slice(0, 10), locale),
              })}{" "}
              <a href={s.source.page} rel="noopener" className={sourceLink}>
                {t("metric.checkFigure")}
              </a>
              <span aria-hidden="true"> · </span>
              <a href={data} className={sourceLink} download>
                {t("metric.dataCsv")}
              </a>
            </p>
          </section>
        );
      })}
    </div>
  );
}
