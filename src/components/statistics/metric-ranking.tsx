import { Link } from "@/i18n/navigation";
import type { Metric } from "@/lib/config/places/schema";
import { chartValue, latestPoint, metricPath, pointSource } from "@/lib/statistics/present";
import type { PlaceSeries } from "@/lib/statistics/read";
import Disclosure from "./disclosure";
import { withUnit, type StatisticsTranslator } from "./shared";

/** One place's latest figure in the ranking, with the page it can be checked on. */
export interface RankRow {
  code: string;
  name: string;
  /** Scaled for display (a share as a percentage). */
  value: number;
  year: number;
  /** Equal values share a rank; 1 is the highest. */
  rank: number;
  /** This statistic's page for the place. */
  href: string;
  /** The publisher's page for this figure. */
  source: string;
}

/** Every place with a figure, highest first, each with where to check it. */
export function rankRows(metric: Metric, all: readonly PlaceSeries[]): RankRow[] {
  const rows = all.flatMap((s) => {
    const p = latestPoint(s);
    return p
      ? [
          {
            code: s.code,
            name: s.name,
            value: chartValue(metric, p.value),
            year: p.year,
            href: `${metricPath(metric.key)}?p=${encodeURIComponent(s.code)}`,
            source: pointSource(s, p).page,
          },
        ]
      : [];
  });
  rows.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  return rows.map((r) => ({ ...r, rank: rows.findIndex((x) => x.value === r.value) + 1 }));
}

/**
 * The rows a reader needs to place one place: the top three, the place with
 * two either side, the bottom three; a gap where rows are skipped. With no
 * place chosen, the five highest and the five lowest.
 */
export function excerpt(rows: readonly RankRow[], focus: ReadonlySet<string>): (RankRow | null)[] {
  const keep = new Set<number>();
  const ends = focus.size > 0 ? 3 : 5;
  for (let i = 0; i < Math.min(ends, rows.length); i += 1) {
    keep.add(i);
    keep.add(rows.length - 1 - i);
  }
  rows.forEach((r, i) => {
    if (!focus.has(r.code)) return;
    for (let j = Math.max(0, i - 2); j <= Math.min(rows.length - 1, i + 2); j += 1) keep.add(j);
  });
  const out: (RankRow | null)[] = [];
  let last = -1;
  for (const i of [...keep].sort((a, b) => a - b)) {
    if (i > last + 1) out.push(null);
    out.push(rows[i]!);
    last = i;
  }
  return out;
}

export function Rows({
  rows,
  focus,
  unit,
  digits,
  locale,
  t,
}: {
  rows: readonly (RankRow | null)[];
  digits: number;
  focus: ReadonlySet<string>;
  unit: string;
  locale: string;
  t: StatisticsTranslator;
}) {
  return (
    <ol className="divide-y divide-subtle">
      {rows.map((r, i) =>
        r === null ? (
          <li key={`gap-${i}`} aria-hidden className="py-1 pl-10 text-fg-tertiary">
            …
          </li>
        ) : (
          <li
            key={r.code}
            className={`grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-2 ${
              focus.has(r.code) ? "bg-surface-raised font-semibold" : ""
            }`}
          >
            <span className="pl-2 text-right text-xs tabular-nums text-fg-tertiary">{r.rank}</span>
            <Link
              href={r.href}
              className="flex min-h-11 min-w-0 items-center text-fg-primary underline-offset-2 hover:underline"
            >
              <span className="truncate">{r.name}</span>
            </Link>
            <a
              href={r.source}
              rel="noopener"
              title={t("metric.checkFigure")}
              className="flex min-h-11 items-center gap-2 pr-2 text-right tabular-nums text-fg-primary underline decoration-dotted underline-offset-4"
            >
              {withUnit(r.value, unit, locale, digits)}
              <span className="text-xs font-normal text-fg-tertiary">{r.year}</span>
            </a>
          </li>
        ),
      )}
    </ol>
  );
}

/**
 * Where every place stands, highest first: a short excerpt around the place
 * chosen, the full list one tap away. A place's name opens its own view of
 * this statistic; its figure opens the publisher's page it was read from.
 */
export default function MetricRanking({
  rows,
  focus,
  unit,
  digits,
  locale,
  t,
}: {
  rows: readonly RankRow[];
  digits: number;
  focus: ReadonlySet<string>;
  unit: string;
  locale: string;
  t: StatisticsTranslator;
}) {
  const short = excerpt(rows, focus);
  return (
    <div className="space-y-3">
      <div className="rounded-surface border border-default bg-surface-base">
        <Rows rows={short} focus={focus} unit={unit} digits={digits} locale={locale} t={t} />
      </div>
      <p className="text-xs text-fg-tertiary">{t("metric.rankHow")}</p>
      {short.length < rows.length && (
        <Disclosure title={t("metric.rankAll", { count: rows.length })}>
          <Rows rows={rows} focus={focus} unit={unit} digits={digits} locale={locale} t={t} />
        </Disclosure>
      )}
    </div>
  );
}
