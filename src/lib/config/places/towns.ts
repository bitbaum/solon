/**
 * Towns with a short address of their own: `/zurich`, `/vaduz`, `/yalta`. Every
 * place has its landing at `/places/<path>`; a town listed here has the same
 * one under a word a person can say aloud.
 *
 * A town whose dealings are written out names its government. A town that more
 * than one authority holds to be theirs has one page, under no country: it
 * names its entry in `serving.ts`, where each authority stands beside the other.
 */
import type { TaskText } from "@/lib/config/services/types";

interface TownBase {
  /** The address: one segment that no page of the site uses. */
  slug: string;
  /** Keys its photograph is found by, the nearest first. */
  photo: readonly string[];
}
/** Its name and its place in the atlas are its government's. */
export interface GovernedTown extends TownBase {
  government: string;
  /** What residents there pay in (ISO 4217). */
  currency: string;
}
export interface SharedTown extends TownBase {
  /** The key of its entry in `serving.ts`. */
  serving: string;
  name: TaskText;
}
export type Town = GovernedTown | SharedTown;

export const TOWNS: readonly Town[] = [
  { slug: "zurich", government: "zurich", currency: "CHF", photo: ["bfs_municipality:261"] },
  { slug: "vaduz", government: "vaduz", currency: "CHF", photo: ["world:liechtenstein"] },
  {
    slug: "san-francisco",
    government: "san-francisco",
    currency: "USD",
    photo: ["iso_3166_2:US-CA", "world:united-states"],
  },
  {
    slug: "yalta",
    serving: "crimea",
    photo: ["iso_3166_2:UA-43"],
    name: {
      en: "Yalta",
      de: "Jalta",
      fr: "Yalta",
      it: "Jalta",
      ru: "Ялта",
      zh: "雅尔塔",
      ja: "ヤルタ",
      ko: "얄타",
    },
  },
  {
    slug: "tskhinval",
    serving: "south-ossetia",
    photo: ["world:south-ossetia"],
    // Each side spells it its own way: with the last letter, or without it.
    name: {
      en: "Tskhinval(i)",
      de: "Zchinwal(i)",
      fr: "Tskhinval(i)",
      it: "Tskhinval(i)",
      ru: "Цхинвал(и)",
      zh: "茨欣瓦利",
      ja: "ツヒンヴァリ",
      ko: "츠힌발리",
    },
  },
];

/** The towns whose dealings are written out. */
export const GOVERNED_TOWNS = TOWNS.filter((t): t is GovernedTown => "government" in t);

export const townOf = (slug: string): Town | null => TOWNS.find((t) => t.slug === slug) ?? null;
export const townHref = (town: Town): string => `/${town.slug}`;
/** The short address of a government's town; null for a canton, a country or a town without one. */
export const townOfGovernment = (id: string): GovernedTown | null =>
  GOVERNED_TOWNS.find((t) => t.government === id) ?? null;
