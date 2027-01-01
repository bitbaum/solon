/**
 * What a place's landing offers to press ("What do you need?"): a thing people say, and where it is
 * done. Every place has the same landing; what is written out for it decides how far a press goes.
 */
import { askPath } from "@/lib/certificates/confirm";
import { TOWNS, townHref, townOfGovernment } from "@/lib/config/places/towns";
import { wantById } from "@/lib/config/services/doors";
import { textIn } from "@/lib/config/services/types";
import { GOVERNMENTS, processIn, processPath, type Government } from "./governments";
import { helpPath, needIn } from "./help";
import { officialHref } from "./official";

/**
 * The buttons of a place without a town page: each is one of the six doors' wants, so what answers
 * it is written once (config/services/doors.ts).
 */
const TILES = [
  { key: "landlord", want: "landlord" },
  { key: "tax", want: "tax" },
  { key: "moving", want: "moving" },
  { key: "travel", want: "passport" },
  { key: "job", want: "job-lost" },
  { key: "business", want: "start" },
  { key: "food", want: "food" },
  { key: "safety", want: "safety" },
  { key: "sleep", want: "sleep" },
] as const;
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

const wayTo = (g: Government, id: string): string | null => {
  const want = wantById(id);
  if (!want) return null;
  return (
    officialHref(g, want.id) ?? (want.need && needIn(g, want.need) ? helpPath(g, want.need) : null)
  );
};

/**
 * What a place without a page for it still asks the assistant about. Hunger, danger and a bed for
 * tonight are left out there: nobody in need is sent to an answer that may not come.
 */
const ASKED: readonly TileKey[] = ["landlord", "tax", "moving", "travel", "job", "business"];

export const tilesFor = (g: Government | null): Tile[] =>
  TILES.flatMap((tile): Tile[] => {
    const href = g && wayTo(g, tile.want);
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
