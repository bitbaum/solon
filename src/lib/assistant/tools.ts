/**
 * The assistant's tools: research's read-only ones (statistics, dimensions,
 * methods, gaps, the law, the web where configured) and one that finds the
 * page where something is done. Nothing here writes.
 */
import { brand } from "@/lib/brand/brand";
import en from "../../../messages/en.json";
import { findIndex } from "@/lib/site/find-index";
import { SITE_LINKS } from "@/lib/site-config";
import type { ResearchTools, ToolResult } from "@/lib/statistics/research";

const FIND_PAGE = {
  type: "function" as const,
  function: {
    name: "find_page",
    description:
      "Find the page of this site where a reader can do or read something: propose a change to a law, contact an authority, compare places, start an organization, vote. Returns pages with their address.",
    parameters: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  },
};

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

export function assistantTools(base: ResearchTools): ResearchTools {
  return {
    ...base,
    specs: [...base.specs, FIND_PAGE],
    run: async (name, args): Promise<ToolResult> => {
      if (name !== "find_page") return base.run(name, args);
      const sources = findPages(String(args.query ?? ""));
      return {
        summary: sources.length ? `${sources.length} pages` : "no page matched; try other words",
        sources,
      };
    },
  };
}
