import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { geoBounds, geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import { feature } from "topojson-client";
import type { ProposalOutline } from "@/lib/config/world/proposals";

const ROOT = join(process.cwd(), "public/geography/world/admin1");
const WIDTH = 640;
const HEIGHT = 440;

/** One country's first-level divisions, from the file the globe already serves; null when it is missing. */
async function divisions(country: string): Promise<Feature<Geometry>[] | null> {
  try {
    const topology = JSON.parse(await readFile(join(ROOT, `${country}.json`), "utf8")) as Topology<{
      admin1: GeometryCollection;
    }>;
    return (feature(topology, topology.objects.admin1) as FeatureCollection<Geometry>).features;
  } catch {
    return null;
  }
}

/** Every country's outline (Natural Earth 1:50m via world-atlas, public domain), as the globe draws them. */
async function countries(fine: boolean): Promise<Feature<Geometry>[]> {
  const world = (fine
    ? await import("world-atlas/countries-50m.json")
    : await import("world-atlas/countries-110m.json")
  ).default as unknown as Topology<{
    countries: GeometryCollection;
  }>;
  return (feature(world, world.objects.countries) as FeatureCollection<Geometry>).features;
}

/**
 * Where a proposal lies, drawn on the server: the divisions of every country
 * it concerns, the ones it covers in the accent. No script, no tiles, no map
 * service: the outlines Solon's globe already serves (Natural Earth 1:10m),
 * projected to fit what the proposal covers with its surroundings in view.
 * A missing file draws nothing rather than failing the page.
 */
export default async function ProposalMap({
  outlines,
  label,
  divisions: showDivisions = true,
}: {
  outlines: readonly ProposalOutline[];
  /** Draw the other divisions of each country (a region's page); off for an overview of many. */
  divisions?: boolean;
  /** What the map shows, for a screen reader: "Veneto, within Italy". */
  label: string;
}) {
  const layers = (
    await Promise.all(
      outlines.map(async (o) => {
        const all = await divisions(o.country);
        if (!all) return null;
        const covered = new Set(o.ids === "all" ? all.map((f) => String(f.id)) : o.ids);
        return {
          country: o.country,
          context: showDivisions ? all.filter((f) => !covered.has(String(f.id))) : [],
          claim: all.filter((f) => covered.has(String(f.id))),
        };
      }),
    )
  ).filter((l): l is NonNullable<typeof l> => l !== null && l.claim.length > 0);
  if (!layers.length) return null;

  const claim: FeatureCollection = {
    type: "FeatureCollection",
    features: layers.flatMap((l) => l.claim),
  };
  // Fit the claim, then step back so a third of the frame is its surroundings.
  const projection = geoMercator().fitExtent(
    [
      [24, 24],
      [WIDTH - 24, HEIGHT - 24],
    ],
    claim as GeoPermissibleObjects,
  );
  projection.scale(projection.scale() * 0.62);
  const [cx, cy] = projection(geoCentroidOf(claim)) ?? [WIDTH / 2, HEIGHT / 2];
  const [tx, ty] = projection.translate();
  projection.translate([tx + WIDTH / 2 - cx, ty + HEIGHT / 2 - cy]);
  // One decimal of a 640-unit frame is a tenth of a pixel: invisible, and a fraction of the bytes.
  const path = geoPath(projection).digits(1);

  // The neighbours: every country whose bounds meet the frame, drawn under the
  // divisions, so a region is never shown floating alone.
  const [west, north] = projection.invert?.([0, 0]) ?? [-180, 90];
  const [east, south] = projection.invert?.([WIDTH, HEIGHT]) ?? [180, -90];
  // An overview (no divisions) takes the 1:110m outlines; a place keeps 1:50m coasts, which line
  // up with its divisions (1:110m around Scotland drew a halo and a crude Ireland).
  const neighbours = (await countries(showDivisions)).filter((f) => {
    const [[w, s], [e, n]] = geoBounds(f as GeoPermissibleObjects);
    return e >= west && w <= east && n >= south && s <= north;
  });

  return (
    <figure className="overflow-hidden rounded-surface border border-default bg-surface-base">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={label}
        className="block h-auto w-full"
      >
        {neighbours.map((f, i) => (
          <path
            key={`n-${i}`}
            d={path(f) ?? undefined}
            className="fill-fg-primary/10 stroke-fg-primary/30"
            strokeWidth={0.8}
          />
        ))}
        {layers.map((l) =>
          l.context.map((f, i) => (
            <path
              key={`${l.country}-c-${i}`}
              d={path(f) ?? undefined}
              className="fill-fg-primary/10 stroke-fg-primary/20"
              strokeWidth={0.5}
            />
          )),
        )}
        {layers.map((l) =>
          l.claim.map((f, i) => (
            <path
              key={`${l.country}-x-${i}`}
              d={path(f) ?? undefined}
              className="fill-accent stroke-surface-base"
              strokeWidth={0.6}
            />
          )),
        )}
      </svg>
    </figure>
  );
}

/** The centre of a collection's bounds, in longitude and latitude. */
function geoCentroidOf(collection: FeatureCollection): [number, number] {
  const bounds = geoPath().bounds(collection as GeoPermissibleObjects);
  return [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2];
}
