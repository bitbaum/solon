import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import ExploreView from "@/components/places/explore-view";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import {
  EXPLORE_METRICS,
  TABLE_COLUMNS,
  columnOf,
  exploreRows,
  seriesKey,
  sortRows,
} from "@/lib/places/explore";
import { loadSeriesFor } from "@/lib/statistics/read";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{
  x?: string;
  y?: string;
  sort?: string;
  dir?: string;
  all?: string;
  hl?: string;
}>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  return { title: t("explore.title"), description: t("explore.intro") };
}

/**
 * Every Swiss commune, each a row of the figures the FSO publishes for it, and
 * any two of them against each other. A tool beside the place pages, like the
 * tax map: the numbers lead to the place.
 */
export default async function ExplorePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const q = await searchParams;
  const x = columnOf(q.x, "population");
  const y = columnOf(q.y, x.key === "foreign" ? "population" : "foreign");
  const sort = columnOf(q.sort, "population");
  const dir = q.dir === "asc" ? "asc" : "desc";
  const series = await loadSeriesFor(db, placesConfig, EXPLORE_METRICS, locale);
  // A figure beyond the table's own, chosen on an axis or to sort by (a vote, a party, jobs):
  // it is loaded, and joins the table.
  const chosen = [x, y, sort].filter(
    (c, i, all) =>
      !TABLE_COLUMNS.some((o) => o.key === c.key) && all.findIndex((o) => o.key === c.key) === i,
  );
  for (const c of chosen) {
    const loaded = await loadSeriesFor(db, placesConfig, [c.metric], locale, {
      variant: c.variant ?? null,
    });
    series.set(seriesKey(c), loaded.get(c.metric) ?? []);
  }
  const columns = [...TABLE_COLUMNS, ...chosen];
  const rows = sortRows(exploreRows(series, columns), sort.key, dir, locale);
  // The page credits the publisher of its first column, the one every row has.
  const source = series.get(EXPLORE_METRICS[0] ?? "")?.[0]?.source ?? null;
  const t = await getTranslations({ locale, namespace: "Places" });
  return (
    <ExploreView
      rows={rows}
      columns={columns}
      x={x}
      y={y}
      sort={sort.key}
      dir={dir}
      all={q.all === "1"}
      highlight={q.hl && /^[0-9]{1,5}$/.test(q.hl) ? q.hl : null}
      source={source}
      locale={locale}
      t={t}
    />
  );
}
