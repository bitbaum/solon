import { describe, expect, it } from "vitest";
import type { Metric } from "@/lib/config/places/schema";
import { dataRows, dataUnit, toCsv } from "../data-export";
import type { PlaceSeries } from "../read";

const share = { key: "share", unit: "ratio" } as unknown as Metric;
const s: PlaceSeries = {
  jurisdictionId: "lb",
  code: "LB",
  name: 'Lebanon, "Republic"',
  slugPath: null,
  points: [
    { year: 2010, value: 0.12, quality: "normal" },
    { year: 2024, value: 0.049, quality: "estimated" },
  ],
  source: {
    key: "wdi",
    url: null,
    retrievedAt: "2026-11-09T10:00:00Z",
    publisher: "=World Bank",
    page: "https://data.worldbank.org/indicator/NE.CON.GOVT.ZS?locations=LB",
  },
};

describe("the figures behind a page, downloaded", () => {
  it("gives each year the value the page shows, the published value and where to check it", () => {
    const rows = dataRows(share, [s], { from: null, to: null });
    expect(rows).toEqual([
      expect.objectContaining({ place: "LB", year: 2010, value: 12, published: 0.12 }),
      expect.objectContaining({
        year: 2024,
        quality: "estimated",
        source: s.source.page,
        retrieved: "2026-11-09",
      }),
    ]);
    expect(rows[1]!.value).toBeCloseTo(4.9);
  });

  it("keeps to the years asked", () => {
    expect(dataRows(share, [s], { from: 2020, to: null }).map((r) => r.year)).toEqual([2024]);
  });

  it("writes a CSV a spreadsheet opens safely: quoted text, no formula run", () => {
    const csv = toCsv(dataRows(share, [s], { from: 2024, to: 2024 }), dataUnit(share));
    const [head, row] = csv.trim().split("\r\n");
    expect(head).toBe(
      "place,name,year,value (percent),published value,quality,publisher,source,retrieved",
    );
    expect(row).toContain('"Lebanon, ""Republic"""');
    expect(row).toContain(",'=World Bank,");
    expect(row).toContain(",2024,");
  });
});
