/** How far each thing people want has got in a place, read off its dealings and plans. */
import { DEMAND, type Demand } from "@/lib/config/services/demand";
import { dealingsOf, eventById, type Government } from "./governments";

/** Not here; how it goes is explained; or a person is taken through it, with dates and letters. */
export type Reach = "missing" | "explained" | "guided";
export interface Wanted {
  demand: Demand;
  reach: Reach;
  /** The dealing it is here. */
  dealing: string | null;
}

export function wantedIn(government: Government): Wanted[] {
  const here = new Set(dealingsOf(government).map((p) => p.id));
  return DEMAND.map((demand) => {
    const dealing = demand.dealings.find((id) => here.has(id)) ?? null;
    const plan = demand.plan && eventById(government, demand.plan)?.plan;
    return { demand, dealing, reach: plan ? "guided" : dealing ? "explained" : "missing" };
  });
}
/** What to build next: what is missing first, then by how many use it or would like to. */
export const nextFor = (government: Government): Wanted[] =>
  wantedIn(government)
    .filter((w) => w.reach !== "guided")
    .sort(
      (a, b) =>
        Number(b.reach === "missing") - Number(a.reach === "missing") ||
        b.demand.did + b.demand.wish - (a.demand.did + a.demand.wish),
    );
