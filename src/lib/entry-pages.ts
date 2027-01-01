/**
 * The pages people arrive on, all built ahead of time: the front page, every town's page and the
 * two pages of a phone's bar that need no database. Sending one costs a few milliseconds whatever
 * the process is doing, so a reader is never turned away from them (load-shed.ts). Seen on
 * 2026-12-29: visitors got "Solon is busy" for a town's page while programs copying the law kept
 * the process at work.
 */
import { TOWNS, townHref } from "@/lib/config/places/towns";
import { DOORS } from "@/lib/config/services/doors";
import { routing } from "@/i18n/routing";
import { APP_TABS } from "@/lib/site-config";

const PAGES = new Set<string>([
  "/",
  ...TOWNS.map(townHref),
  ...TOWNS.flatMap((town) => DOORS.map((door) => `${townHref(town)}/for/${door}`)),
  ...TOWNS.flatMap((a) =>
    TOWNS.filter((b) => b !== a && "government" in a && "government" in b).map(
      (b) => `${townHref(a)}/vs/${b.slug}`,
    ),
  ),
  APP_TABS.more,
  APP_TABS.file,
]);

export function isEntryPage(pathname: string): boolean {
  const [, first = "", ...rest] = pathname.split("/");
  const prefixed = (routing.locales as readonly string[]).includes(first);
  return PAGES.has(prefixed ? `/${rest.join("/")}` : pathname);
}
