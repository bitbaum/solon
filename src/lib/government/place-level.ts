/**
 * The level of the place a government speaks for, in its country's own words: the level key of
 * its country pack (canton, state, municipality), read from the place's path. The services keep
 * no list of levels of their own (design: docs/design/2026-12-one-graph.md).
 *
 * Kept apart from governments.ts, which pages load: this reads the whole Places config, and only
 * what asks for a level pays for it.
 */
import type { Government } from "@/lib/config/services/government";
import { placesConfig } from "@/lib/config/places";
import type { CountryPack, Level } from "@/lib/config/places/schema";
import { worldEntryOfPack } from "@/lib/config/world";

export interface PlaceLevel {
  pack: CountryPack;
  level: Level;
}

/** The pack whose root place has this path: a country's own pack, by the world's name for it. */
const packAt = (root: string, packs: readonly CountryPack[]): CountryPack | undefined =>
  packs.find((pack) => !pack.yields && worldEntryOfPack(pack)?.slug === root);

/**
 * Pure. One level down the pack per segment of the path, along the levels every parent is divided
 * into (a level that covers only some parents, or lies beside the hierarchy, is never guessed).
 * Null where the path leaves the pack's one line: its place is then the database's to say.
 */
export function levelAt(
  path: string,
  packs: readonly CountryPack[] = placesConfig.packs,
): PlaceLevel | null {
  const [root, ...below] = path.split("/");
  const pack = root ? packAt(root, packs) : undefined;
  let level = pack?.levels.find((l) => l.parent === null && l.overlaps === undefined);
  if (!pack || !level) return null;
  for (const _ of below) {
    const next = pack.levels.filter((l) => l.parent === level!.key && l.coverage === "full");
    if (next.length !== 1) return null;
    level = next[0]!;
  }
  return { pack, level };
}

export const placeLevelOf = (government: Government): PlaceLevel | null => levelAt(government.path);
