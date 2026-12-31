/** The authorities' own way to something, where a place has one written out. */
import { dealingsOf, eventPath, eventsOf, processPath, type Government } from "./governments";
import type { Process } from "@/lib/config/services/process";

/** The first of these dealings the place lists: a town's own one stands for the federation's. */
export function officialDealing(
  government: Government,
  ids: readonly string[] | undefined,
): Process | null {
  const listed = dealingsOf(government);
  return ids?.flatMap((id) => listed.find((p) => p.id === id) ?? [])[0] ?? null;
}

/** The plan that takes a person through it comes before a single dealing. */
export function officialHref(
  government: Government,
  by: { plan?: string; dealings?: readonly string[] },
): string | null {
  if (by.plan && eventsOf(government).some((e) => e.id === by.plan))
    return eventPath(government, by.plan);
  const process = officialDealing(government, by.dealings);
  return process ? processPath(process.id) : null;
}
