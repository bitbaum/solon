/**
 * What a place's landing offers to press ("What do you need?"): a thing people say, and where it is
 * done. Every place has the same landing; what is written out for it decides how far a press goes.
 */
import { askPath } from "@/lib/certificates/confirm";
import { TOWNS, townHref, townOfGovernment } from "@/lib/config/places/towns";
import { textIn } from "@/lib/config/services/types";
import {
  eventPath,
  eventsOf,
  GOVERNMENTS,
  processIn,
  processPath,
  type Government,
} from "./governments";
import { helpPath, needIn } from "./help";

/** The first of these that a place has: a plan, a dealing, or help with a need. */
const TILES = [
  { key: "landlord", plan: "landlord-letter" },
  { key: "tax", plan: "tax-time" },
  { key: "moving", plan: "moving-here" },
  { key: "travel", dealings: ["passport", "li-passport"] },
  { key: "job", plan: "losing-a-job", dealings: ["unemployment", "li-unemployment"] },
  { key: "business", plan: "starting-a-business" },
  { key: "food", need: "food" },
  { key: "safety", need: "safety" },
  { key: "sleep", need: "sleep" },
] as const satisfies readonly {
  key: string;
  plan?: string;
  dealings?: readonly string[];
  need?: string;
}[];
export type TileKey = (typeof TILES)[number]["key"];

/** What people do among themselves here, with nobody's leave. */
export type WithoutKey = "address" | "rent" | "certificates" | "association" | "help" | "decide";
export interface WithoutCard {
  key: WithoutKey;
  href: string;
}
export const withoutOffice = (g: Government | null): WithoutCard[] => [
  { key: "address", href: askPath("address") },
  { key: "rent", href: askPath("rent") },
  { key: "certificates", href: "/certificates" },
  ...(g && processIn(g, "association")
    ? [{ key: "association" as const, href: processPath("association") }]
    : []),
  ...(g ? [{ key: "help" as const, href: helpPath(g) }] : []),
  { key: "decide", href: "/decide" },
];

/** A button: its page, or null where the place has none and the question box is asked instead. */
export interface Tile {
  key: TileKey;
  href: string | null;
}

const wayTo = (g: Government, tile: (typeof TILES)[number]): string | null => {
  if ("plan" in tile && eventsOf(g).some((e) => e.id === tile.plan)) return eventPath(g, tile.plan);
  if ("dealings" in tile) {
    const id = tile.dealings.find((d) => processIn(g, d));
    if (id) return processPath(id);
  }
  return "need" in tile && needIn(g, tile.need) ? helpPath(g, tile.need) : null;
};

/**
 * What a place without a page for it still asks the assistant about. Hunger, danger and a bed for
 * tonight are left out there: nobody in need is sent to an answer that may not come.
 */
const ASKED: readonly TileKey[] = ["landlord", "tax", "moving", "travel", "job", "business"];

export const tilesFor = (g: Government | null): Tile[] =>
  TILES.flatMap((tile): Tile[] => {
    const href = g && wayTo(g, tile);
    if (href) return [{ key: tile.key, href }];
    return ASKED.includes(tile.key) ? [{ key: tile.key, href: null }] : [];
  });

export interface StartPlace {
  /** The place's path in the atlas, as the reader's own list of places keeps it. */
  path: string;
  name: string;
  href: string;
}
/** The cities whose dealings are written out, in the order they were built. */
export const startPlaces = (locale: string): StartPlace[] =>
  GOVERNMENTS.flatMap((g) => {
    const town = townOfGovernment(g.id);
    return town ? [{ path: g.path, name: textIn(g.place, locale), href: townHref(town) }] : [];
  });

/** A town with one page for all who claim it: found by its name in any of our languages. */
export interface SharedTownName {
  name: string;
  href: string;
  words: string[];
}
export const sharedTowns = (locale: string): SharedTownName[] =>
  TOWNS.flatMap((town) =>
    "serving" in town
      ? [
          {
            name: textIn(town.name, locale),
            href: townHref(town),
            words: [town.slug, ...Object.values(town.name).flatMap((n) => n ?? [])].map((w) =>
              w.toLowerCase(),
            ),
          },
        ]
      : [],
  );
