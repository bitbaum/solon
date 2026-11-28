import { describe, expect, it } from "vitest";
import { withComputed, type ExploreRow } from "../explore";
import { exampleTax } from "../explore-tax";
import type { MapData } from "../map-view";

const row = (code: string): ExploreRow => ({
  jurisdictionId: code,
  code,
  name: code,
  slugPath: null,
  values: {},
  year: 2025,
});

describe("the explorer's tax column", () => {
  it("has nothing to work out for a pack without a tax model", () => {
    expect(exampleTax({ taxPack: null, places: [] } as unknown as MapData)).toBeNull();
  });

  it("sets a worked-out value on the rows that have one, by code", () => {
    const rows = [row("1"), row("2")];
    withComputed(rows, "tax", new Map([["2", 20_407]]));
    expect(rows[0]!.values.tax).toBeUndefined();
    expect(rows[1]!.values.tax).toBe(20_407);
  });
});
