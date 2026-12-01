import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { ADAPTERS } from "../adapters";
import { importBatchSchema, type ImportBatch } from "../importer/batch";
import { checkBatch } from "../importer/validate";
import { specificFirst } from "../search";

/** The source's file through its adapter, as the importer reads it. */
function mapSource(sourceKey: string, bytes: Uint8Array): ImportBatch {
  const source = placesConfig.sources.find((s) => s.key === sourceKey)!;
  const adapter = ADAPTERS.get(source.adapter)!;
  const decoded = adapter.decode!(bytes);
  return importBatchSchema.parse(
    adapter.map(adapter.schema.parse(decoded), {
      source,
      pack: placesConfig.packs.find((p) => p.key === source.packs[0]),
      options: adapter.options?.parse(source.options),
      retrieval: { url: null, validFrom: null },
      skip: () => undefined,
    } as never),
  );
}

const file = join(__dirname, "../../../../data/places/switzerland/zurich-postcode-quarters.csv");

describe("the City of Zürich's postcodes by quarter", () => {
  it("reads 8053 as Witikon, by its share of the addresses", () => {
    const batch = mapSource("zurich-postcode-quarters", new Uint8Array(readFileSync(file)));
    expect(checkBatch(batch, placesConfig, "zurich-postcode-quarters").problems).toEqual([]);
    const rows = batch.postcodes!.filter((p) => p.postcode === "8053");
    const witikon = rows.find((r) => r.place.value === "74");
    expect(witikon?.share).toBeCloseTo(0.9855, 4);
    // Every postcode's shares add up to the whole.
    const sums = new Map<string, number>();
    for (const r of batch.postcodes!)
      sums.set(r.postcode, (sums.get(r.postcode) ?? 0) + (r.share ?? 0));
    for (const [postcode, sum] of sums) expect(sum, postcode).toBeCloseTo(1, 2);
  });

  it("puts the quarter before the city when it holds most of the postcode", () => {
    const city = {
      slugPath: "switzerland/zurich/bezirk-zurich/zurich",
      localities: [{ share: 1 }],
    };
    const witikon = {
      slugPath: "switzerland/zurich/bezirk-zurich/zurich/kreis-7/witikon",
      localities: [{ share: 0.9855 }],
    };
    const hirslanden = {
      slugPath: "switzerland/zurich/bezirk-zurich/zurich/kreis-7/hirslanden",
      localities: [{ share: 0.0131 }],
    };
    expect(specificFirst([city, witikon, hirslanden]).map((h) => h.slugPath)).toEqual([
      witikon.slugPath,
      city.slugPath,
      hirslanden.slugPath,
    ]);
    // A postcode split between quarters keeps the city first.
    const hottingen = {
      ...hirslanden,
      slugPath: hirslanden.slugPath.replace("hirslanden", "hottingen"),
      localities: [{ share: 0.4 }],
    };
    expect(specificFirst([city, hottingen])[0]).toBe(city);
  });
});
