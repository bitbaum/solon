/**
 * Two towns beside each other: for each want, the way each has and what that way itself says it
 * costs and takes. Nothing is ranked, and "not found" means we have not found it.
 */
import { GOVERNED_TOWNS, type GovernedTown, type Town } from "@/lib/config/places/towns";
import { DOORS, wantById, type Door } from "@/lib/config/services/doors";
import { textIn } from "@/lib/config/services/types";
import { governmentOf, processPath } from "@/lib/government/governments";
import { officialDealing } from "@/lib/government/official";
import { wantViews, type WantView } from "./view";

export interface Side extends Pick<WantView, "ways"> {
  official: { title: string; href: string; fee: string | null; time: string | null } | null;
}
export interface Row {
  want: string;
  title: string;
  sides: [Side, Side];
}

export const townName = (town: Town, locale: string): string => {
  const name = "name" in town ? town.name : governmentOf(town.government)?.place;
  return name ? textIn(name, locale) : town.slug;
};

/** The towns whose dealings are written out: only those can be set beside each other. */
export const COMPARED = GOVERNED_TOWNS;
export const comparedTown = (slug: string): GovernedTown | null =>
  COMPARED.find((t) => t.slug === slug) ?? null;

function officialIn(town: Town, want: string, locale: string): Side["official"] {
  const government = "government" in town ? governmentOf(town.government) : null;
  const process = government && officialDealing(government, wantById(want)?.dealings);
  return process
    ? {
        title: textIn(process.title, locale),
        href: processPath(process.id, government),
        fee: process.fee ? textIn(process.fee, locale) : null,
        time: process.time ? textIn(process.time, locale) : null,
      }
    : null;
}

export function compareDoor(a: Town, b: Town, door: Door, locale: string): Row[] {
  const other = wantViews(b, door, locale);
  return wantViews(a, door, locale).map((w, i) => ({
    want: w.id,
    title: w.title,
    sides: [
      { ways: w.ways, official: officialIn(a, w.id, locale) },
      { ways: other[i]!.ways, official: officialIn(b, w.id, locale) },
    ],
  }));
}

export const compareTowns = (a: Town, b: Town, locale: string) =>
  DOORS.map((door) => ({ door, rows: compareDoor(a, b, door, locale) }));
