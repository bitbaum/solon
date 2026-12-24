import { Meter } from "@bitbaum/chartkit/react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PlaceOption, PlaceStanding } from "@/lib/statistics/place-summary";
import PlaceChooser from "./place-chooser";
import { standingText, withUnit, type StatisticsTranslator } from "./shared";

export interface OverviewRow {
  key: string;
  label: string;
  href: string;
  unit: string;
  /** Decimals its figures are written with (`digitsFor`). */
  digits: number;
  standing: PlaceStanding | null;
}

export interface OverviewTheme {
  key: string;
  label: string;
  rows: OverviewRow[];
}

/** The address of the overview for a place, keeping what the link already carries. */
const placeHref = (code: string, keep: [string, string][]) =>
  `/statistics?${new URLSearchParams([...keep, ["place", code]])}`;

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
  // What the place has a figure for comes first; a theme with none is named at the end.
  const has = (theme: OverviewTheme) => theme.rows.some((r) => r.standing);
  const ordered = [...themes.filter(has), ...themes.filter((theme) => !has(theme))];
  const covered = themes.reduce((n, theme) => n + theme.rows.filter((r) => r.standing).length, 0);
  return (
    <section aria-labelledby="place-overview" className="space-y-8">
      <PlaceChooser
        options={options.map((o) => ({ ...o, href: placeHref(o.code, keep) }))}
        chosen={place.code}
        name="place"
        keep={keep}
        texts={{
          label: t("index.placeLabel"),
          show: t("index.placeShow"),
          placeholder: t("index.placeSearch"),
          none: t("index.placeNone"),
        }}
      />

      <div className="space-y-1">
        <h2 id="place-overview" className="text-2xl font-semibold text-fg-primary">
          {place.name}
        </h2>
        <p className="text-fg-secondary">{t("index.placeCoverage", { covered, total })}</p>
      </div>

      {ordered.map((theme) => (
        <section key={theme.key} aria-labelledby={`theme-${theme.key}`} className="space-y-3">
          <h3 id={`theme-${theme.key}`} className="text-lg font-semibold text-fg-primary">
            {theme.label}
          </h3>
          {theme.rows.some((r) => r.standing) && (
            <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
              {theme.rows.map((row) =>
                row.standing ? (
                  <li
                    key={row.key}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-4 py-2 md:grid-cols-[minmax(0,1fr)_auto_18rem] md:items-center"
                  >
                    <Link
                      href={row.href}
                      className="flex min-h-11 min-w-0 items-center text-fg-primary underline-offset-2 hover:underline"
                    >
                      {row.label}
                    </Link>
                    <a
                      href={row.standing.source}
                      rel="noopener"
                      title={t("metric.checkFigure")}
                      className="inline-flex min-h-11 items-center justify-end gap-2 whitespace-nowrap font-semibold tabular-nums text-fg-primary underline decoration-dotted underline-offset-4"
                    >
                      {/* A rate's unit is in the measure's name beside it; per cent is part of the number. */}
                      {withUnit(
                        row.standing.value,
                        row.unit === "%" ? row.unit : "",
                        locale,
                        row.digits,
                      )}
                      <span className="text-xs font-normal text-fg-tertiary">
                        {row.standing.year}
                      </span>
                    </a>
                    <div className="col-span-2 flex items-center gap-3 pb-1 text-sm text-fg-secondary md:col-span-1 md:pb-0">
                      {/* The words beside it say the same, so the bar is for the eye alone. */}
                      <span aria-hidden className="inline-flex">
                        <Meter
                          value={row.standing.above}
                          max={100}
                          label={standingText(row.standing, t)}
                          tone="neutral"
                          showValue={false}
                        />
                      </span>
                      <span>{standingText(row.standing, t)}</span>
                    </div>
                    {row.standing.far && (
                      <p className="col-span-full mb-1 text-sm text-fg-primary">
                        {t("index.placeFar")}{" "}
                        <Link href={`${row.href}#careful`} className="underline">
                          {t("index.placeFarOpen")}
                        </Link>
                      </p>
                    )}
                  </li>
                ) : null,
              )}
            </ul>
          )}
          {theme.rows.some((r) => !r.standing) && (
            <p className="text-sm text-fg-tertiary">
              {t("index.placeNoFigure", { place: place.name })}{" "}
              {theme.rows
                .filter((r) => !r.standing)
                .map((row, i) => (
                  <span key={row.key}>
                    {i > 0 && " · "}
                    <Link href={row.href} className="text-fg-secondary underline">
                      {row.label}
                    </Link>
                  </span>
                ))}
            </p>
          )}
        </section>
      ))}
    </section>
  );
}
