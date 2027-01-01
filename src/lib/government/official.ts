/** The authorities' own way to something, where a place has one written out. */
import {
  dealingsOf,
  eventPath,
  eventsOf,
  lineOf,
  processPath,
  type Government,
} from "./governments";
import type { Elsewhere } from "@/lib/config/services/elsewhere";
import type { Process } from "@/lib/config/services/process";

/** The first dealing that answers a want here: the nearest level's, and only one the place lists. */
export function officialDealing(government: Government, want: string): Process | null {
  const listed = dealingsOf(government);
  for (const level of lineOf(government))
    for (const id of level.wants?.[want]?.dealings ?? []) {
      const process = listed.find((p) => p.id === id);
      if (process) return process;
    }
  return null;
}

/** Where else a want can be met, as the nearest level that knows states it. */
export const elsewhereFor = (government: Government, want: string): Elsewhere | null =>
  lineOf(government).flatMap((level) => level.elsewhere?.[want] ?? [])[0] ?? null;

/** The plan that takes a person through it comes before a single dealing. */
export function officialHref(government: Government, want: string): string | null {
  const plan = lineOf(government).flatMap((level) => level.wants?.[want]?.plan ?? [])[0];
  if (plan && eventsOf(government).some((e) => e.id === plan)) return eventPath(government, plan);
  const process = officialDealing(government, want);
  return process ? processPath(process.id) : null;
}
