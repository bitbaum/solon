import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import type { Metric } from "@/lib/config/places/schema";
import { localized } from "@/lib/places/place-view";
import type { ScatterPoint } from "@/lib/statistics/compare";
import { chartValue, metricPath } from "@/lib/statistics/present";
import type { SanityFinding } from "@/lib/statistics/sanity";
import SanityPanel from "./sanity-panel";
import { formatFigure, unitLabel, type StatisticsTranslator } from "./shared";
import ScatterPlot from "./scatter-plot";

interface CompareViewProps {
  metrics: Metric[];
  x: Metric | null;
  y: Metric | null;
  points: ScatterPoint[];
  /** Decimals each measure is written with. */
  digits: { x: number; y: number };
  sanity: SanityFinding[];
  locale: Locale;
  t: StatisticsTranslator;
}

/** /statistics/compare: any two measures against each other, with the numbers in a table beneath. */
export default function CompareView({
  metrics,
  x,
  y,
  points,
  digits,
  sanity,
  locale,
  t,
}: CompareViewProps) {
  const name = (m: Metric) => {
    const unit = unitLabel(m, t);
    return `${localized(m.label, locale)}${unit ? `, ${unit}` : ""}`;
  };
  return (
    <PageLayout title={t("compare.title")} kicker={t("kicker")} description={t("compare.intro")}>
      <div className="max-w-5xl space-y-8">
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
              <select name={axis} defaultValue={(axis === "x" ? x : y)?.key} className="field">
                {metrics.map((m) => (
                  <option key={m.key} value={m.key}>
                    {localized(m.label, locale)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="submit" className="btn-secondary min-h-11">
            {t("compare.show")}
          </button>
        </form>
        <SanityPanel findings={sanity} t={t} />
        {x && y && points.length > 0 ? (
          <ScatterPlot
            points={points}
            xLabel={name(x)}
            yLabel={name(y)}
            fx={(v) => formatFigure(chartValue(x, v), locale, digits.x)}
            fy={(v) => formatFigure(chartValue(y, v), locale, digits.y)}
            hrefOf={(p) => `${metricPath(x.key)}?p=${p.code}`}
            caption={t("compare.caption", {
              x: localized(x.label, locale),
              y: localized(y.label, locale),
            })}
            columns={{ place: t("event.colPlace"), year: t("metric.mapColYear") }}
            tableTitle={t("compare.tableTitle")}
          />
        ) : (
          <p className="rounded-surface border border-default bg-surface-base p-6 text-fg-secondary">
            {t("compare.empty")}
          </p>
        )}
        <p className="mb-0 text-sm text-fg-tertiary">{t("compare.caveat")}</p>
        <Link href="/statistics" className="text-sm text-fg-secondary underline">
          {t("compare.back")}
        </Link>
      </div>
    </PageLayout>
  );
}
