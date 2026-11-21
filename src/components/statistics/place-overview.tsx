import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PlaceOption, PlaceStanding } from "@/lib/statistics/place-summary";
import { formatFigure, standingText, type StatisticsTranslator } from "./shared";

export interface OverviewRow {
  key: string;
  label: string;
  href: string;
  unit: string;
  standing: PlaceStanding | null;
}

export interface OverviewTheme {
  key: string;
  label: string;
  rows: OverviewRow[];
}

interface PlaceOverviewProps {
  place: PlaceOption;
  options: PlaceOption[];
  themes: OverviewTheme[];
  /** Query parameters to carry through a change of place (a group's `org`). */
  keep: [string, string][];
  locale: Locale;
  t: StatisticsTranslator;
}

/**
 * The answer first: one place across every statistic, a row each — its latest
 * figure and where it stands among the other places — grouped by what the
 * statistic is about. The full ranking of every place is one click away, on
 * the statistic's own page.
 */
export default function PlaceOverview({
  place,
  options,
  themes,
  keep,
  locale,
  t,
}: PlaceOverviewProps) {
  const total = themes.reduce((n, theme) => n + theme.rows.length, 0);
  const covered = themes.reduce((n, theme) => n + theme.rows.filter((r) => r.standing).length, 0);
  return (
    <section aria-labelledby="place-overview" className="space-y-8">
      <form method="get" className="flex flex-wrap items-end gap-3">
        {keep.map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label className="flex flex-col gap-1 text-sm text-fg-secondary">
          {t("index.placeLabel")}
          <select name="place" defaultValue={place.code} className="field min-w-64">
            {options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-secondary min-h-11">
          {t("index.placeShow")}
        </button>
      </form>

      <div className="space-y-1">
        <h2 id="place-overview" className="text-2xl font-semibold text-fg-primary">
          {place.name}
        </h2>
        <p className="mb-0 text-fg-secondary">{t("index.placeCoverage", { covered, total })}</p>
      </div>

      {themes.map((theme) => (
        <section key={theme.key} aria-labelledby={`theme-${theme.key}`} className="space-y-3">
          <h3 id={`theme-${theme.key}`} className="text-lg font-semibold text-fg-primary">
            {theme.label}
          </h3>
          <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
            {theme.rows.map((row) => (
              <li
                key={row.key}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_9rem_21rem] md:items-center"
              >
                <Link
                  href={row.href}
                  className="min-w-0 text-fg-primary underline-offset-2 hover:underline"
                >
                  {row.label}
                </Link>
                {row.standing ? (
                  <>
                    <a
                      href={row.standing.source}
                      rel="noopener"
                      title={t("metric.checkFigure")}
                      className="inline-flex min-h-11 items-center justify-end gap-1 text-right font-semibold tabular-nums text-fg-primary underline decoration-dotted underline-offset-4"
                    >
                      {formatFigure(row.standing.value, locale)}
                      {row.unit ? ` ${row.unit}` : ""}{" "}
                      <span className="text-xs font-normal text-fg-tertiary">
                        {row.standing.year}
                      </span>
                    </a>
                    <span className="col-span-2 text-sm text-fg-secondary md:col-span-1 md:text-right">
                      {standingText(row.standing, t)}
                    </span>
                  </>
                ) : (
                  <span className="col-span-2 text-sm text-fg-tertiary md:col-span-2 md:text-right">
                    {t("index.placeNoFigure", { place: place.name })}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
