/**
 * What a colour on the globe means, said once: how much law Solon holds at a
 * place, the acts in force of the authority that makes law there and of every
 * authority within it (`counts.ts`). The same five classes on every level, a
 * country's and a county's, so a shade means one thing wherever it is seen,
 * and the legend under the globe reads them out. Colours are the design
 * tokens' map scale (`--map-scale-1..7`), spread over its whole length.
 */
import { classColour } from "@/lib/places/map-view";
import type { MapColours } from "@/components/places/map-colours";

/** The lower bound of each class: 1–9 acts, 10–99, 100–999, 1,000–9,999, 10,000 and more. */
export const LAW_CLASSES = [1, 10, 100, 1_000, 10_000] as const;

/** The class of a number of acts, 0 for the lowest; -1 for none. */
export function lawClass(acts: number): number {
  if (!(acts >= 1)) return -1;
  let k = 0;
  while (k + 1 < LAW_CLASSES.length && acts >= LAW_CLASSES[k + 1]!) k++;
  return k;
}

/** A place's colour for its law; the no-data colour where Solon holds none. */
export function lawColour(acts: number, colours: Pick<MapColours, "scale" | "noData">): string {
  const k = lawClass(acts);
  return k < 0 ? colours.noData : classColour(k, LAW_CLASSES.length, colours.scale);
}

/** One row of a legend: its colour and the range it stands for. */
export interface LegendItem {
  colour: string;
  /** The range in the reader's words ("10–99 acts"). */
  label: string;
}

/** The legend of the law scale: each class lowest first, then none. */
export function lawLegend(
  colours: Pick<MapColours, "scale" | "noData">,
  label: (from: number, to: number | null) => string,
  none: string,
): LegendItem[] {
  return [
    ...LAW_CLASSES.map((from, k) => ({
      colour: classColour(k, LAW_CLASSES.length, colours.scale),
      label: label(from, k + 1 < LAW_CLASSES.length ? LAW_CLASSES[k + 1]! - 1 : null),
    })),
    { colour: colours.noData, label: none },
  ];
}
