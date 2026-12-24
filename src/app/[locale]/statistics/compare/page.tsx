import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import CompareView from "@/components/statistics/compare-view";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { scatterPoints } from "@/lib/statistics/compare";
import { byCode, digitsFor, statisticMetrics } from "@/lib/statistics/present";
import { loadSeriesFor } from "@/lib/statistics/read";
import { checkScatter, screenMetric } from "@/lib/statistics/sanity";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ x?: string; y?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return { title: t("compare.metaTitle"), description: t("compare.metaDescription") };
}

/** Two measures against each other, one point per place, at the latest year it has both. */
export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const q = await searchParams;
  const metrics = statisticMetrics(placesConfig);
  const x = metrics.find((m) => m.key === q.x) ?? metrics[0];
  const y =
    metrics.find((m) => m.key === q.y) ?? metrics.find((m) => m.key !== x?.key) ?? metrics[0];
  const loaded = x && y ? await loadSeriesFor(db, placesConfig, [x.key, y.key], locale) : new Map();
  // The same screen the measures' own pages apply: a figure held back there is held back here.
  const screened = (metric: typeof x) =>
    metric
      ? screenMetric(metric, byCode(loaded.get(metric.key) ?? []))
      : { series: [], findings: [] };
  const [xs, ys] = [screened(x), screened(y)];
  const points = scatterPoints(xs.series, ys.series);
  const both = new Set(points.map((p) => p.name));
  const withheld = (x === y ? xs.findings : [...xs.findings, ...ys.findings]).filter(
    (f) => f.severity === "withheld" && f.places.some((name) => both.has(name)),
  );
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return (
    <CompareView
      metrics={metrics}
      x={x ?? null}
      y={y ?? null}
      points={points}
      digits={{ x: x ? digitsFor(x, xs.series) : 1, y: y ? digitsFor(y, ys.series) : 1 }}
      sanity={[...withheld, ...checkScatter(points)]}
      locale={locale}
      t={t}
    />
  );
}
