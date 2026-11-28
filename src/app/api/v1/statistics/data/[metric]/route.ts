import { NextResponse } from "next/server";
import { toLocale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { dataRows, dataUnit, toCsv } from "@/lib/statistics/data-export";
import { placesFromQuery } from "@/lib/statistics/metric-page";
import {
  findStatistic,
  metricFromSlug,
  metricPath,
  metricSlug,
  pickPlaces,
  pickYears,
} from "@/lib/statistics/present";
import { loadSeries } from "@/lib/statistics/read";
import { screenSeries } from "@/lib/statistics/sanity";

export const dynamic = "force-dynamic";

/**
 * The figures of one statistic, the "data" behind every number on its page:
 * `?p=LB,FI` (or every place), `?from=2000&to=2024`, `?format=csv|json`,
 * `?locale=` for place names. Each row names its publisher and the page the
 * figure can be checked on.
 */
export async function GET(request: Request, ctx: { params: Promise<{ metric: string }> }) {
  const { metric: key } = await ctx.params;
  const params = new URL(request.url).searchParams;
  // The page's slug (`economy-government-consumption`) or the key itself.
  const metric =
    findStatistic(placesConfig, metricFromSlug(key)) ?? findStatistic(placesConfig, key);
  if (!metric) return NextResponse.json({ error: `no statistic ${key}` }, { status: 404 });
  const format = params.get("format") ?? "json";
  if (format !== "json" && format !== "csv")
    return NextResponse.json({ error: "format must be csv or json" }, { status: 400 });
  const year = (name: string) => {
    const v = params.get(name);
    return v && /^\d{4}$/.test(v) ? v : undefined;
  };
  const locale = toLocale(params.get("locale") ?? "en");
  const places = placesFromQuery({
    p: params.getAll("p"),
    places: params.get("places") ?? undefined,
  });
  const screened = screenSeries(
    metric.plausible,
    await loadSeries(db, placesConfig, metric.key, locale),
    { fixedByLaw: metric.statistic?.fixedByLaw === true },
  );
  const shown = pickPlaces(screened.series, places.join(","));
  const years = pickYears(shown, year("from"), year("to"));
  const rows = dataRows(metric, shown, years);
  const unit = dataUnit(metric);
  const cache = { "cache-control": "public, max-age=3600, stale-while-revalidate=86400" };
  if (format === "csv") {
    const name = `solon-${metricSlug(metric.key)}${places.length > 0 ? `-${places.join("-")}` : ""}.csv`;
    return new Response(toCsv(rows, unit), {
      headers: {
        ...cache,
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="${name}"`,
      },
    });
  }
  return NextResponse.json(
    { metric: metric.key, unit, page: metricPath(metric.key), rows },
    { headers: cache },
  );
}
