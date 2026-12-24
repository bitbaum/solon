import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import type { Metric } from "@/lib/config/places/schema";
import type { PlaceSeries } from "@/lib/statistics/read";
import AxisBuilder from "./axis-builder";
import AxisPanel, { type AxisPanelProps } from "./axis-panel";
import PlaceOverview, { type OverviewTheme } from "./place-overview";
import type { PlaceOption } from "@/lib/statistics/place-summary";
import type { StatisticsTranslator } from "./shared";

interface StatisticsIndexProps {
  statistics: { metric: Metric; series: PlaceSeries[] }[];
  /** The place the overview is read for, the places to choose from, and its rows by theme. */
  overview: {
    place: PlaceOption;
    options: PlaceOption[];
    themes: OverviewTheme[];
    keep: [string, string][];
  };
  axes: Omit<AxisPanelProps, "t" | "locale">[];
  /** The dimensions held in layers, for the section that opens them. */
  dimensions: { key: string; label: string; summary: string }[];
  /** The axis a reader built in the link, ready to draw. */
  custom: Omit<AxisPanelProps, "t" | "locale"> | null;
  builder: {
    chosen: import("@/lib/statistics/axes").Axis | null;
    hidden: [string, string][];
  };
  /** The link carries weights: the reader is at the calculator, so it stays open. */
  weighing: boolean;
  locale: Locale;
  t: StatisticsTranslator;
}

/**
 * /statistics: one place across every statistic, grouped by theme (the full
 * ranking of every place is on each statistic's own page); then the
 * dimensions; then the axes, folded until a reader opens them or a link
 * carries weights.
 */
export default function StatisticsIndex({
  statistics,
  overview,
  axes,
  dimensions,
  custom,
  builder,
  weighing,
  locale,
  t,
}: StatisticsIndexProps) {
  return (
    <PageLayout title={t("index.title")} kicker={t("kicker")} description={t("index.intro")}>
      <div className="max-w-5xl space-y-12">
        <PlaceOverview {...overview} locale={locale} t={t} />

        <section className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-fg-primary">{t("index.dimensionsTitle")}</h2>
            <p className="max-w-3xl text-fg-secondary">{t("index.dimensionsIntro")}</p>
            <p className="mb-0 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <Link href="/statistics/why" className="text-fg-primary underline">
                {t("why.title")}
              </Link>
              <Link href="/statistics/methods" className="text-fg-primary underline">
                {t("methods.title")}
              </Link>
              <Link href="/statistics/gaps" className="text-fg-primary underline">
                {t("gaps.title")}
              </Link>
              <Link href="/statistics/quality" className="text-fg-primary underline">
                {t("checks.title")}
              </Link>
              <Link href="/statistics/research" className="text-fg-primary underline">
                {t("research.title")}
              </Link>
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 [&>li:last-child:nth-child(odd)]:md:col-span-2">
            {dimensions.map((d) => (
              <li
                key={d.key}
                className="min-w-0 space-y-3 rounded-surface border border-default bg-surface-base p-6"
              >
                <h3 className="text-xl font-semibold text-fg-primary">{d.label}</h3>
                <p className="mb-0 text-sm text-fg-secondary">{d.summary}</p>
                <Link href={`/statistics/dimension/${d.key}`} className="btn-secondary min-h-11">
                  {t("index.dimensionOpen")}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <details
          open={custom !== null || builder.chosen !== null || weighing || undefined}
          className="group space-y-6 rounded-surface border border-default bg-surface-base p-6"
        >
          <summary className="cursor-pointer list-none space-y-2">
            <h2 className="text-2xl font-semibold text-fg-primary">{t("index.axesTitle")}</h2>
            <p className="mb-0 max-w-3xl text-fg-secondary">{t("index.axesIntro")}</p>
            <span className="btn-secondary mt-2 min-h-11 group-open:hidden">
              {t("index.axesOpen")}
            </span>
          </summary>
          {axes.map((axis) => (
            <AxisPanel
              key={`${axis.axis.key}-${axis.axis.version}`}
              {...axis}
              locale={locale}
              t={t}
            />
          ))}
          <AxisBuilder
            metrics={statistics.map((x) => x.metric)}
            chosen={builder.chosen}
            hidden={builder.hidden}
            locale={locale}
            t={t}
          />
          {custom && <AxisPanel {...custom} locale={locale} t={t} />}
          <p className="mb-0">
            <Link href="/statistics/compare" className="btn-secondary min-h-11">
              {t("index.compareLink")}
            </Link>
          </p>
        </details>
      </div>
    </PageLayout>
  );
}
