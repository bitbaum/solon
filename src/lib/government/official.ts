/** The authorities' own way to something, where a place has one written out. */
import { dealingsOf, eventPath, eventsOf, processPath, type Government } from "./governments";

/** The plan that takes a person through it comes before a single dealing. */
export function officialHref(
  government: Government,
  by: { plan?: string; dealings?: readonly string[] },
): string | null {
  if (by.plan && eventsOf(government).some((e) => e.id === by.plan))
    return eventPath(government, by.plan);
  const here = new Set(dealingsOf(government).map((p) => p.id));
  const id = by.dealings?.find((d) => here.has(d));
  return id ? processPath(id) : null;
}
