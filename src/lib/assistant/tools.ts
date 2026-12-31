/**
 * The assistant's tools: research's read-only ones (statistics, dimensions,
 * methods, gaps, the law, the web where configured), one that finds the page
 * where something is done, and one that reads the official ways to change a
 * place's law. Nothing here writes.
 */
import { brand } from "@/lib/brand/brand";
import en from "../../../messages/en.json";
import type { Locale } from "@/i18n/routing";
import { LAW_AUTHORITIES, countryOf } from "@/lib/config/law";
import { localizeRoute, routesOfAuthority, type OfficialRoute } from "@/lib/config/law/routes";
import { authoritiesNamed } from "@/lib/law/ask/places";
import { findIndex } from "@/lib/site/find-index";
import { SITE_LINKS } from "@/lib/site-config";
import type { Government } from "@/lib/government/governments";
import { governmentTools, runGovernmentTool } from "./government";
import type { ResearchTools, ToolResult } from "@/lib/statistics/research";

const FIND_PAGE = {
  type: "function" as const,
  function: {
    name: "find_page",
    description:
      "Find the page of this site where a reader can do or read something: propose a change to a law, contact an authority, compare places, start an organization, vote. Returns pages with their address.",
    parameters: {
      type: "object",
      properties: { query: { type: "string", description: "What to do there, in English" } },
      required: ["query"],
    },
  },
};

const CHANGE_ROUTES = {
  type: "function" as const,
  function: {
    name: "change_routes",
    description:
      "The official ways to change the law of a place from outside its parliament: initiatives, referendums and petitions, who may sign, how many signatures, the deadline and the provision. Use it whenever the question is how to change, propose or stop a law somewhere.",
    parameters: {
      type: "object",
      properties: { place: { type: "string", description: "A city, region or country" } },
      required: ["place"],
    },
  },
};

const MAX_ROUTES = 8;

function routeText(route: OfficialRoute): string {
  const place = LAW_AUTHORITIES.find((a) => a.key === route.authority)?.label ?? route.authority;
  const s = route.signatures;
  const window = route.window;
  return [
    `Official way to change the law of ${place}: ${route.name}.`,
    `Who may sign: ${route.whoMaySign}.`,
    s ? `Signatures: ${"count" in s ? s.count : `${s.percent}% of ${s.of}`}.` : "",
    route.barSetElsewhere ? `Signatures: ${route.alsoRequired?.join(" ")}` : "",
    window
      ? `Time to collect them: ${"months" in window ? `${window.months} months` : `${window.days} days`}.`
      : "",
    `What follows: ${route.outcome}`,
    `Provision: ${route.source.title}, ${route.source.provision}, read on ${route.source.readOn}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** The place's own routes first, then its country's, each with the provision that makes it. */
export function changeRoutes(place: string, locale: Locale): { text: string; href: string }[] {
  const named = authoritiesNamed(place);
  const own = new Set(named);
  for (const a of LAW_AUTHORITIES)
    if (a.label.toLowerCase() === place.trim().toLowerCase()) own.add(a.key);
  const countries = new Set([...own].map(countryOf));
  const national = LAW_AUTHORITIES.filter(
    (a) => a.place?.scheme === "iso_3166_1" && countries.has(a.place.value) && !own.has(a.key),
  ).map((a) => a.key);
  // The narrowest place first: a city's own routes before its canton's.
  const narrow = [...own].sort((a, b) => Number(isWithin(b)) - Number(isWithin(a)));
  return [...narrow, ...national]
    .flatMap(routesOfAuthority)
    .filter((r) => r.purpose !== "case" && !r.local)
    .slice(0, MAX_ROUTES)
    .map((r) => ({ text: routeText(localizeRoute(r, locale)), href: r.source.url }));
}

const isWithin = (key: string) => Boolean(LAW_AUTHORITIES.find((a) => a.key === key)?.within);

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2);

export function findPages(query: string, limit = 6): { text: string; href: string }[] {
  const wanted = wordsOf(query);
  if (!wanted.length) return [];
  const links = en.Site.links as Record<string, string>;
  const lines = en.Site.desc as Record<string, string>;
  const pages = [
    ...SITE_LINKS.map((l) => ({
      title: links[l.key] ?? l.key,
      line: lines[l.key] ?? "",
      href: l.href,
    })),
    ...findIndex("en").map((e) => ({ title: e.title, line: e.description, href: e.href })),
  ];
  return pages
    .map((p) => {
      const title = p.title.toLowerCase();
      const all = `${title} ${p.line.toLowerCase()}`;
      const score = wanted.reduce(
        (n, w) => n + (title.includes(w) ? 2 : all.includes(w) ? 1 : 0),
        0,
      );
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((p) => ({ text: `${brand.name} has a page "${p.title}": ${p.line}`, href: p.href }));
}

/** The sources that share most words with the question, the page's own first where they tie. */
export function nearest<T extends { text: string }>(
  sources: readonly T[],
  question: string,
  limit: number,
): T[] {
  // A word's first letters, so "Swiss numbers" finds "number" and an inflected name its place.
  const wanted = [...new Set(wordsOf(question).filter((w) => w.length > 3))].map((w) =>
    w.slice(0, 6),
  );
  return sources
    .map((source, i) => {
      const words = wordsOf(source.text);
      return { source, i, score: wanted.filter((w) => words.some((x) => x.startsWith(w))).length };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((s) => s.source);
}

const nameOf = (spec: unknown) => (spec as { function?: { name?: string } }).function?.name;

/**
 * `asked` is the conversation, for the residence permit it names. On a government's
 * own pages (`onPage`) the statistics are left out: a free model with four
 * tools picks the right one more often, and sooner, than one with twelve.
 */
export function assistantTools(
  base: ResearchTools,
  locale: Locale,
  {
    asked = "",
    government,
    onPage,
    moves = null,
  }: {
    asked?: string;
    government: Government | null;
    onPage: boolean;
    /** Who moves where: offered everywhere but on a government's pages whose place has no count. */
    moves?: {
      spec: unknown;
      here: boolean;
      run: (args: Record<string, unknown>) => Promise<ToolResult>;
    } | null;
  },
): ResearchTools {
  const theirs = onPage ? base.specs.filter((spec) => nameOf(spec) === "search_law") : base.specs;
  return {
    ...base,
    specs: [
      ...(government ? governmentTools(government) : []),
      ...(moves && (moves.here || !onPage) ? [moves.spec] : []),
      ...theirs,
      FIND_PAGE,
      CHANGE_ROUTES,
    ],
    run: async (name, args): Promise<ToolResult> => {
      const dealt = government && runGovernmentTool(name, args, locale, asked, government);
      if (dealt) return dealt;
      if (name === "who_moves" && moves) return moves.run(args);
      if (name === "change_routes") {
        const routes = changeRoutes(String(args.place ?? ""), locale);
        return {
          summary: routes.length
            ? `${routes.length} official ways`
            : "no official way is recorded for this place yet",
          sources: [...routes, ...findPages("propose change law", 2)],
        };
      }
      if (name !== "find_page") return base.run(name, args);
      const sources = findPages(String(args.query ?? ""));
      return {
        summary: sources.length ? `${sources.length} pages` : "no page matched; try other words",
        sources,
      };
    },
  };
}
