/**
 * Where a place's figures come from: who published them and the page a reader
 * checks them on. Imports only the configuration, so the loader (read.ts) and
 * the presentation (present.ts) can both use it.
 */
import { findSource, type Metric, type PlacesConfig } from "@/lib/config/places/schema";
import { alpha3Of } from "@/lib/config/world/countries";

/** How many of the latest years the OECD's table opens on. */
const OECD_YEARS = 10;

/**
 * The publisher's own page for the series, narrowed to one place where the publisher can: the
 * World Bank's chart of that country, the OECD's table of exactly the series read (the country,
 * the measure and nothing else, its latest years), so the figure on the page is the one shown here.
 */
export function seriesPageFor(metric: Metric, placeCode: string | null): string {
  const series = metric.statistic!.series;
  const url = new URL(series.url);
  if (placeCode && url.hostname === "data.worldbank.org") {
    url.searchParams.set("locations", placeCode);
  }
  if (placeCode && url.hostname === "data-explorer.oecd.org" && series.key) {
    let country: string;
    try {
      country = alpha3Of(placeCode);
    } catch {
      return url.toString();
    }
    url.searchParams.set("dq", series.key.replace("{iso3}", country));
    url.searchParams.set("lom", "LASTNPERIODS");
    url.searchParams.set("lo", String(OECD_YEARS));
    url.searchParams.set("to[TIME_PERIOD]", "false");
    url.searchParams.set("vw", "tb");
  }
  return url.toString();
}

/**
 * Who published a place's figures, and the page a reader checks them on: the metric's own
 * series where its reader read them, else the source that supplied them. Liechtenstein's tax
 * revenue is its statistics office's; the OECD, whose series the statistic is defined by, does
 * not cover it. A source no longer registered is credited to the series.
 */
export function figureSource(
  config: PlacesConfig,
  metric: Metric,
  sourceKey: string,
  placeCode: string | null,
  /** Which figure, where the publisher prints it in a document of its own (`pages.readings`). */
  reading?: { variant?: string | null; year: number },
): { publisher: string; page: string } {
  const source = findSource(config, sourceKey);
  const series = metric.statistic?.series;
  if (series && (!source || source.adapter === series.read)) {
    return { publisher: series.publisher, page: seriesPageFor(metric, placeCode) };
  }
  const own = source?.pages?.[metric.key];
  const printed = own?.readings?.find(
    (r) => r.year === reading?.year && (r.variant ?? null) === (reading.variant ?? null),
  );
  return {
    publisher: source?.publisher ?? sourceKey,
    page: printed?.page ?? own?.page ?? source?.homepage ?? "",
  };
}
