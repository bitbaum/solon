/** Who answers each want in a town: nothing here is guessed, a town without an answer says so. */
import { servingByKey } from "@/lib/config/places/serving";
import type { Town } from "@/lib/config/places/towns";
import { wantsBehind, type Door, type Want } from "@/lib/config/services/doors";
import { textIn } from "@/lib/config/services/types";
import {
  dealingsOf,
  eventPath,
  eventsOf,
  governmentOf,
  processPath,
  type Government,
} from "@/lib/government/governments";
import { helpPath, needIn } from "@/lib/government/help";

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

function officialWay(government: Government, want: Want): WayView[] {
  if (want.plan && eventsOf(government).some((e) => e.id === want.plan))
    return [{ kind: "official", href: eventPath(government, want.plan) }];
  const here = new Set(dealingsOf(government).map((p) => p.id));
  const id = want.dealings?.find((d) => here.has(d));
  return id ? [{ kind: "official", href: processPath(id) }] : [];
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
  return [
    ...officialWay(government, want),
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
