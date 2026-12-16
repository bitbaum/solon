import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import {
  hiddenLawProposal,
  isHiddenLawProposal,
  isLawTarget,
  publicProposals,
} from "../law-visibility";

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "__tests__" ? [] : sources(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("law proposal visibility", () => {
  it("hides only a law change nobody has opened", () => {
    expect(isLawTarget("law:CH:812.121#art_19_b")).toBe(true);
    expect(isLawTarget("orangecat:allocation_policy:x")).toBe(false);
    expect(isHiddenLawProposal({ target: "law:CH:220#art_1", status: "DRAFT" })).toBe(true);
    expect(isHiddenLawProposal({ target: "law:CH:220#art_1", status: "OPEN" })).toBe(false);
    expect(isHiddenLawProposal({ target: null, status: "DRAFT" })).toBe(false);
  });

  it("keeps proposals without a target in the public lists", () => {
    const dialect = new PgDialect();
    expect(dialect.sqlToQuery(hiddenLawProposal).sql).toContain("coalesce(");
    expect(dialect.sqlToQuery(publicProposals).sql).toContain("coalesce(");
  });

  it("is the one rule every public list uses", () => {
    const offenders = sources("src").filter(
      (path) =>
        !/domain\/(law-visibility|test-data)\.ts$/.test(path) &&
        /\brealProposals\b/.test(readFileSync(path, "utf8")),
    );
    expect(offenders).toEqual([]);
  });
});
