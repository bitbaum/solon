/**
 * ROADMAP.md and CHANGELOG.md link to each other through `{#id}` tokens
 * (bip-kit linkDevelopment): a milestone declares an id, the changelog line
 * that delivered it cites the same id, and /roadmap and /changelog link both
 * ways. A typo would silently drop the link, so the files are held to it.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readRefs } from "@bitbaum/bip-kit";
import { CAPABILITY_ROADMAP, DATA_CAPABILITY_ROADMAP } from "@/lib/content/capabilities";

const read = (name: string) => readFileSync(join(process.cwd(), name), "utf8").split("\n");

/** Ids on goal headings and milestone lines — the first line, which is what the map reads. */
function declared(): string[] {
  return read("ROADMAP.md")
    .filter((l) => /^###\s|^\s*[-*]\s+\[[ xX]\]\s/.test(l))
    .flatMap((l) => readRefs(l).refs);
}

describe("roadmap ↔ changelog links", () => {
  it("declares each id once, on the line the map reads", () => {
    const ids = declared();
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const all = read("ROADMAP.md").flatMap((l) => readRefs(l).refs);
    expect(all.filter((id) => !ids.includes(id))).toEqual([]);
  });

  it("has a place for everything the site says is not live yet, written so the map shows it", () => {
    const linked = [
      ...Object.values(CAPABILITY_ROADMAP),
      ...Object.values(DATA_CAPABILITY_ROADMAP),
      "goal-paid-plans",
      ...readFileSync(join(process.cwd(), "content/faq.md"), "utf8")
        .split("/roadmap#")
        .slice(1)
        .map((rest) => rest.slice(0, rest.indexOf(")"))),
    ];
    for (const anchor of linked) {
      const mark = anchor.startsWith("goal-") ? "### " : "- [ ] ";
      const id = `{#${anchor.replace(/^(goal|step)-/, "")}}`;
      const line = read("ROADMAP.md").find((l) => l.startsWith(mark) && l.endsWith(id));
      expect(line, anchor).toBeDefined();
      // The map leaves out a step that names code or a file.
      if (mark !== "### ")
        expect(line!.replace("`@bitbaum/chartkit`", ""), anchor).not.toContain("`");
    }
  });

  it("every id the changelog cites is declared on the roadmap", () => {
    const ids = new Set(declared());
    const cited = read("CHANGELOG.md").flatMap((l) => readRefs(l).refs);
    expect(cited.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("every ticked milestone with an id is delivered by some changelog line", () => {
    const cited = new Set(read("CHANGELOG.md").flatMap((l) => readRefs(l).refs));
    const done = read("ROADMAP.md")
      .filter((l) => /^\s*[-*]\s+\[[xX]\]\s/.test(l))
      .flatMap((l) => readRefs(l).refs);
    expect(done.filter((id) => !cited.has(id))).toEqual([]);
  });
});
