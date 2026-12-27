import { Meter, Sparkline } from "@bitbaum/chartkit/react";
import { Link } from "@/i18n/navigation";
import Disclosure from "@/components/ui/disclosure";
import { PROFILE_FIGURE_GROUPS } from "@/lib/config/places/profile-figures";
import { UNITS } from "@/lib/config/places/units";
import type { ProfileFigureView } from "@/lib/places/profile-figures";
import type { PlacesTranslator } from "./translator";

/** A figure as a reader reads it: a share in per cent, a rate to one decimal, a score whole. */
function formatFigure(figure: ProfileFigureView, locale: string): string {
  const rule = UNITS[figure.unit];
  return new Intl.NumberFormat(locale, {
    ...(rule.percent ? { style: "percent" as const } : {}),
    maximumFractionDigits: rule.figureDecimals,
  }).format(figure.value);
}

/**
 * A place's figures, the same card for each: what it measures, the latest
 * value and its year, where it stands among the countries reporting that
 * year, its trend, and the series and source one tap away. Grouped by what a
 * reader asks: what the state takes, how it is governed, how safe it is, how
 * many live there and what they produce.
 */
export default function PlaceFigures({
  figures,
  place,
  allHref = null,
  locale,
  t,
}: {
  figures: readonly ProfileFigureView[];
  place: string;
  /** The page that lists every series held for the place, and what is missing. */
  allHref?: string | null;
  locale: string;
  t: PlacesTranslator;
}) {
  if (figures.length === 0 && !allHref) return null;
  // Placed among the countries (a country with figures most countries report), or read beside
  // the other places that hold the same series (a region, or figures few countries have).
  const ranked = figures.some((f) => f.position !== null);
  const card = (f: ProfileFigureView) => {
    const percent = f.position
      ? Math.round((f.position.below / Math.max(1, f.position.others)) * 100)
      : null;
    // The ends said as ends: "higher than 0%" reads as a riddle.
    const position =
      f.position && percent !== null
        ? f.position.below === 0
          ? t("figures.lowest", { count: f.position.others + 1, year: f.year })
          : f.position.below === f.position.others
            ? t("figures.highest", { count: f.position.others + 1, year: f.year })
            : t("figures.position", {
                percent,
                count: f.position.others,
                year: f.year,
              })
        : null;
    return (
      <li
        key={f.key}
        className="flex min-w-0 flex-col gap-2 rounded-surface border border-default bg-surface-base p-4"
      >
        <span className="text-sm text-fg-secondary">{f.label}</span>
        <div className="flex items-end justify-between gap-4">
          <span className="text-2xl font-semibold tabular-nums text-fg-primary">
            {formatFigure(f, locale)}
          </span>
          {f.trend.length > 0 && (
            <Sparkline
              points={f.trend.map((p) => ({ x: p.year, y: p.value }))}
              label={t("figures.trend", {
                label: f.label,
                from: f.trend[0]?.year ?? f.year,
              })}
            />
          )}
        </div>
        {position && percent !== null && (
          <div className="flex items-center gap-3">
            <Meter value={percent} max={100} label={position} tone="neutral" showValue={false} />
            <p className="text-xs text-fg-secondary">{position}</p>
          </div>
        )}
        <Link
          href={f.href}
          className="mt-auto text-xs text-fg-tertiary underline-offset-4 hover:text-fg-secondary hover:underline"
        >
          {t("figures.source", { publisher: f.publisher, year: f.year })} →
        </Link>
      </li>
    );
  };
  const groups = PROFILE_FIGURE_GROUPS.map((group) => ({
    group,
    rows: figures.filter((f) => f.group === group),
  })).filter((g) => g.rows.length > 0);
  const grid = (rows: readonly ProfileFigureView[]) => (
    <ul className="grid gap-3 sm:grid-cols-2">{rows.map(card)}</ul>
  );
  const [first, ...rest] = groups;
  return (
    <section aria-labelledby="place-figures" className="space-y-4">
      <div>
        <h2 id="place-figures" className="headline text-2xl text-fg-primary">
          {t("figures.title")}
        </h2>
        {figures.length > 0 && (
          <p className="mt-2 text-sm text-fg-secondary">
            {t(ranked ? "figures.intro" : "figures.introPart", { place })}
          </p>
        )}
      </div>
      {/* The first group answers; the others are a row each until asked for. */}
      {first && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-fg-secondary">
            {t(`figures.groups.${first.group}`)}
          </h3>
          {grid(first.rows)}
        </div>
      )}
      {rest.map(({ group, rows }) => (
        <Disclosure
          key={group}
          title={t(`figures.groups.${group}`)}
          hint={rows.map((f) => f.label).join(" · ")}
        >
          {grid(rows)}
        </Disclosure>
      ))}
      {allHref && (
        <Link href={allHref} className="btn-secondary min-h-11">
          {t("figures.all")}
        </Link>
      )}
    </section>
  );
}
