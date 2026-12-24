/**
 * The layers of law a person lives under and their voice in each: who makes the rules, how many
 * are in force there, and the official ways to change them that are open to an ordinary person.
 */
import type { Locale } from "@/i18n/routing";
import {
  localizeRoute,
  routesByReach,
  routesOfAuthority,
  type OfficialRoute,
} from "@/lib/config/law/routes";
import type { PlaceLaw } from "@/lib/law/place-law";

export interface LawLayer {
  key: string;
  name: string;
  /** Acts in force the register holds; 0 when none has been read yet. */
  acts: number;
  /** The names of the ways open to anyone, residents or voters, nearest to a reader first. */
  ways: string[];
  /** Whether any way is known here at all, one only a member of the legislature can start included. */
  known: boolean;
}

const own = (route: OfficialRoute) => route.openTo !== undefined && route.openTo !== "members";

/** Pure. Nearest layer first, as `law` is. */
export const lawLayers = (law: readonly PlaceLaw[], locale: Locale): LawLayer[] =>
  law.map(({ key, name, registered, acts }) => {
    const routes = routesByReach(routesOfAuthority(key));
    return {
      key,
      name,
      acts: Math.max(registered, acts),
      ways: [...new Set(routes.filter(own).map((r) => localizeRoute(r, locale).name))],
      known: routes.length > 0,
    };
  });
