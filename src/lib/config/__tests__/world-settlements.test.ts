import { describe, expect, it } from "vitest";
import { CLAUSES } from "@/lib/config/world/settlements";

describe("the divorce papers", () => {
  it("asks each question once, as a question", () => {
    expect(new Set(CLAUSES.map((c) => c.id)).size).toBe(CLAUSES.length);
    for (const c of CLAUSES) {
      expect(c.id).toMatch(/^[a-z]+$/);
      expect(c.question.trim().endsWith("?"), c.id).toBe(true);
    }
  });

  it("answers each with at least three real cases, each sourced", () => {
    for (const c of CLAUSES) {
      expect(c.precedents.length, c.id).toBeGreaterThanOrEqual(3);
      for (const p of c.precedents) {
        expect(p.case).toMatch(/\d{4}/);
        expect(p.how.trim().endsWith("."), `${c.id}: ${p.case}`).toBe(true);
        expect(p.source.url).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      }
    }
  });
});
