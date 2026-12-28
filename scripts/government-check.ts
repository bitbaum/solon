/**
 * Do the offices' own pages still say what each dealing under /government says?
 *
 *   pnpm run government:check                 read every page, write data/government/watch.json
 *   pnpm run government:check --only a,b      only these dealings
 *   pnpm run government:check --site host     only the dealings that rest on this site
 *   pnpm run government:check --unfound       also list what is stated and on none of its pages
 *
 * Reads public pages politely, uses no AI and no secrets. A weekly workflow runs it
 * (.github/workflows/data-refresh.yml); a dealing whose page changed says so on its own page until
 * somebody has read the source again. After correcting a text, run it with `--only`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { GOVERNMENTS } from "@/lib/config/services/governments";
import {
  factsOf,
  look,
  pagesOf,
  type Page,
  type Watch,
  type Watched,
} from "@/lib/government/watch";
import { HELPERS } from "@/lib/government/help";
import { readable } from "@/lib/government/watch-page";
import { pageText } from "@/lib/statistics/verify-sources";
import { askSilentSitesAgain, publicPage, SilentSite } from "./lib/public-page";

const FILE = "data/government/watch.json";
const PACE_MS = 700;
/** Sites read side by side. */
const SITES = 8;
/**
 * Sites that refuse every connection from GitHub's computers and from our server alike (measured
 * 2026-12-28). They answer an ordinary connection: run the check with `--site` from one.
 */
const NOT_FROM_A_DATA_CENTRE = ["www.stadt-zuerich.ch"];
/** From so many pages on, a site none of which answers is reported as such. */
const WHOLE_SITE = 5;
/** So many of a site's facts gone at once is a new way of building pages, not new rules. */
const REBUILT = 0.4;
function bySiteOf<T>(items: readonly T[], site: (item: T) => string): Map<string, T[]> {
  const sites = new Map<string, T[]>();
  for (const item of items) sites.set(site(item), [...(sites.get(site(item)) ?? []), item]);
  return sites;
}
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function read(url: string): Promise<Page> {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await pause(4000 * attempt);
    try {
      const response = await publicPage(url);
      if (response.status === 404 || response.status === 410) {
        if (attempt) return "gone";
        continue;
      }
      if (!response.ok) continue;
      const type = response.headers.get("content-type") ?? "";
      const raw = await pageText(new Uint8Array(await response.arrayBuffer()), type);
      return { text: readable(raw, type) };
    } catch (error) {
      if (error instanceof SilentSite) return "unread";
      // Asked again; after the last time it counts as not read today.
    }
  }
  return "unread";
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const only = args.includes("--only") ? args[args.indexOf("--only") + 1]?.split(",") : undefined;
  const dealings = [...GOVERNMENTS.flatMap((g) => g.processes), ...HELPERS];
  const site = args.includes("--site") ? args[args.indexOf("--site") + 1] : undefined;
  const hostOf = (url: string) => new URL(url).host;
  const chosen = dealings.filter(
    (d) =>
      (!only || only.includes(d.id)) && (!site || pagesOf(d).some((url) => hostOf(url) === site)),
  );
  const closed = process.env.GITHUB_ACTIONS ? NOT_FROM_A_DATA_CENTRE : [];
  const before = JSON.parse(readFileSync(FILE, "utf8")) as Watch;

  const pages = new Map<string, Page>();
  // One page at a time from each site, a few sites side by side.
  const readAll = async (urls: readonly string[]) => {
    const queue = [...bySiteOf(urls, (url) => new URL(url).host).values()].sort(
      (a, b) => b.length - a.length,
    );
    const reader = async () => {
      for (let site = queue.shift(); site; site = queue.shift())
        for (const url of site) {
          pages.set(url, await read(url));
          await pause(PACE_MS);
        }
    };
    await Promise.all(Array.from({ length: SITES }, reader));
  };
  const asked = [...new Set(chosen.flatMap(pagesOf))];
  await readAll(asked.filter((url) => !closed.includes(hostOf(url))));
  askSilentSitesAgain();
  // What did not answer in the crowd is asked once more at the end.
  await readAll([...pages].flatMap(([url, page]) => (page === "unread" ? [url] : [])));

  const seen = new Map<string, Watched>(
    chosen.map((d) => [
      d.id,
      look(
        d,
        pagesOf(d).map((url) => pages.get(url) ?? "unread"),
        before[d.id],
      ),
    ]),
  );
  const newlyLost = (id: string) =>
    (seen.get(id)?.lost ?? []).filter((fact) => !before[id]?.lost?.includes(fact));
  const bySource = bySiteOf(chosen, (d) => new URL(d.source).host);
  for (const [site, theirs] of bySource) {
    const held = theirs.reduce((n, d) => n + (before[d.id]?.holds.length ?? 0), 0);
    const lost = theirs.reduce((n, d) => n + newlyLost(d.id).length, 0);
    if (held < 20 || lost / held < REBUILT) continue;
    console.log(`UNREADABLE ${site}: ${lost} of ${held} facts gone at once; nothing is concluded`);
    for (const d of theirs) if (before[d.id]) seen.set(d.id, before[d.id]!);
  }

  const after: Record<string, Watched> = {};
  for (const id of dealings.map((d) => d.id).sort()) {
    const now = seen.get(id) ?? before[id];
    if (now) after[id] = now;
  }
  writeFileSync(FILE, await format(JSON.stringify(after), { parser: "json", printWidth: 100 }));

  for (const d of chosen) {
    const now = seen.get(d.id)!;
    const lost = newlyLost(d.id);
    const gone = (now.gone ?? []).filter((url) => !before[d.id]?.gone?.includes(url));
    if (lost.length)
      console.log(`CHANGED ${d.id}: no longer says ${lost.join(", ")} (${d.source})`);
    for (const url of gone) console.log(`CHANGED ${d.id}: the page is gone: ${url}`);
    if (args.includes("--unfound")) {
      const unfound = factsOf(d).filter((fact) => !now.holds.includes(fact));
      if (unfound.length) console.log(`unfound ${d.id}: ${unfound.join(", ")}`);
    }
  }
  const unread = [...pages].flatMap(([url, page]) => (page === "unread" ? [url] : []));
  for (const url of unread) console.log(`not read today: ${url}`);
  for (const host of closed)
    console.log(
      `not asked from here: ${asked.filter((u) => hostOf(u) === host).length} pages of ${host}`,
    );
  // One page not read is a bad moment; a whole site is a check that is not taking place.
  for (const [site, theirs] of bySiteOf([...pages.keys()], (url) => new URL(url).host))
    if (theirs.length >= WHOLE_SITE && theirs.every((url) => pages.get(url) === "unread"))
      console.log(`SITE UNREAD ${site}: none of its ${theirs.length} pages answered`);
  const facts = chosen.reduce((n, d) => n + factsOf(d).length, 0);
  const watched = chosen.reduce((n, d) => n + seen.get(d.id)!.holds.length, 0);
  console.log(
    `${chosen.length} dealings, ${pages.size - unread.length} of ${pages.size} pages read, ${watched} of ${facts} facts watched`,
  );
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
