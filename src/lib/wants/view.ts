/** Who answers each want in a town: nothing here is guessed, a town without an answer says so. */
import { servingByKey } from "@/lib/config/places/serving";
import type { Town } from "@/lib/config/places/towns";
import { wantsBehind, type Door, type Want } from "@/lib/config/services/doors";
import { textIn } from "@/lib/config/services/types";
import { governmentOf } from "@/lib/government/governments";
import { helpPath, needIn } from "@/lib/government/help";
import { officialHref } from "@/lib/government/official";

/** `official`: the authorities' way; `help`: organisations; `among`: people, without an office. */
export interface WayView {
  kind: "official" | "help" | "among";
  href: string;
  /** How many organisations help, for `help`. */
  count?: number;
}
export interface WantView {
  id: string;
  title: string;
  ways: WayView[];
}

function waysIn(town: Town, want: Want): WayView[] {
  const among: WayView[] = want.among ? [{ kind: "among", href: want.among }] : [];
  if ("serving" in town) {
    const serving = servingByKey(town.serving);
    // Both sides stand beside each other on the town's own page.
    const matter = serving && want.matter && serving.matters.includes(want.matter);
    return matter
      ? [{ kind: "official", href: `/${town.slug}#matter-${want.matter}` }, ...among]
      : among;
  }
  const government = governmentOf(town.government);
  if (!government) return among;
  const need = want.need ? needIn(government, want.need) : null;
  const official = officialHref(government, want.id);
  return [
    ...(official ? [{ kind: "official" as const, href: official }] : []),
    ...(need
      ? [
          {
            kind: "help" as const,
            href: helpPath(government, want.need),
            count: need.helpers.length,
          },
        ]
      : []),
    ...among,
  ];
}

export const wantViews = (town: Town, door: Door, locale: string): WantView[] =>
  wantsBehind(door).map((want) => ({
    id: want.id,
    title: textIn(want.title, locale),
    ways: waysIn(town, want),
  }));
