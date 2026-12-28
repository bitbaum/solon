/** What the front page offers to press, for each city that is built out: a thing people say, and where it is done. */
import { askPath } from "@/lib/certificates/confirm";
import { textIn } from "@/lib/config/services/types";
import {
  eventPath,
  eventsOf,
  GOVERNMENTS,
  placePath,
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
const without = (g: Government): { key: WithoutKey; href: string }[] => [
  { key: "address", href: askPath("address") },
  { key: "rent", href: askPath("rent") },
  { key: "certificates", href: "/certificates" },
  ...(processIn(g, "association")
    ? [{ key: "association" as const, href: processPath("association") }]
    : []),
  { key: "help", href: helpPath(g) },
  { key: "decide", href: "/decide" },
];

export interface StartPlace {
  id: string;
  name: string;
  href: string;
  tiles: { key: TileKey; href: string }[];
  without: { key: WithoutKey; href: string }[];
}

const wayTo = (g: Government, tile: (typeof TILES)[number]): string | null => {
  if ("plan" in tile && eventsOf(g).some((e) => e.id === tile.plan)) return eventPath(g, tile.plan);
  if ("dealings" in tile) {
    const id = tile.dealings.find((d) => processIn(g, d));
    if (id) return processPath(id);
  }
  return "need" in tile && needIn(g, tile.need) ? helpPath(g, tile.need) : null;
};

/** The cities, in the order they were built; a canton or a country is above one, never a choice beside it. */
export const startPlaces = (locale: string): StartPlace[] =>
  GOVERNMENTS.filter((g) => g.level === "city").map((g) => ({
    id: g.id,
    name: textIn(g.place, locale),
    href: placePath(g),
    tiles: TILES.flatMap((tile) => {
      const href = wayTo(g, tile);
      return href ? [{ key: tile.key, href }] : [];
    }),
    without: without(g),
  }));
