import { describe, expect, it } from "vitest";
import { syncSummary } from "../startup-sync";

describe("what a sync at start logs", () => {
  it("counts what was written", () => {
    expect(syncSummary({ asserted: ["a", "b"], retracted: [], unchanged: 5, skipped: [] })).toBe(
      "statistics records: 2 asserted, 0 retracted, 5 unchanged",
    );
  });

  it("names the first record left out, with why", () => {
    expect(
      syncSummary({
        asserted: [],
        retracted: [],
        unchanged: 0,
        skipped: [{ key: "event:x", reason: "place not loaded" }],
      }),
    ).toContain("1 skipped (event:x: place not loaded)");
  });
});
