import type { PlaceLaw } from "@/lib/law/place-law";
import type { PlacesTranslator } from "./translator";
import { routesAlong } from "./place-change";

export interface GlanceCounts {
  law: readonly PlaceLaw[];
  /** Laws that took effect in the past twelve months. */
  changed: number;
  /** Places one level and more inside it. */
  places: number;
}

/**
 * A place in four numbers, right under its photograph: the laws in force
 * here, how many changed this year, the official ways its people can change
 * them, the places inside it. Each is a way to the part of the page that
 * explains it, so the page reads as an answer first and a reference after.
 * A number Solon does not hold is left out, never shown as a zero.
 */
export default function PlaceGlance({
  counts,
  locale,
  t,
}: {
  counts: GlanceCounts;
  locale: string;
  t: PlacesTranslator;
}) {
  const number = new Intl.NumberFormat(locale);
  // The in-force count /law shows (counts.ts), not the subset whose text is held.
  const inForce = counts.law.reduce((sum, a) => sum + a.registered, 0);
  const routes = routesAlong(counts.law).reduce((sum, a) => sum + a.routes.length, 0);
  const tiles = [
    { key: "laws" as const, count: inForce, href: "#place-law" },
    { key: "changed" as const, count: counts.changed, href: "#place-recent" },
    { key: "routes" as const, count: routes, href: "#place-routes" },
    { key: "places" as const, count: counts.places, href: "#place-parts" },
  ].filter((tile) => tile.count > 0);
  if (tiles.length === 0) return null;
  return (
    <nav aria-label={t("glance.label")}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tiles.map((tile) => (
          <li key={tile.key} className="min-w-0">
            <a
              href={tile.href}
              className="flex h-full min-h-11 flex-col gap-1 rounded-surface border border-default bg-surface-base px-4 py-3 transition-colors hover:bg-surface-raised"
            >
              <span className="text-2xl font-bold tabular-nums leading-none text-fg-primary">
                {number.format(tile.count)}
              </span>
              <span className="text-xs text-fg-secondary">
                {t(`glance.${tile.key}`, { count: tile.count })}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
