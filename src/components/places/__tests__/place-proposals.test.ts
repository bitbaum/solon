import { describe, expect, it } from "vitest";
import { proposalsCovering } from "@/components/places/place-proposals";

describe("proposals on a place's page", () => {
  it("lists every proposal that covers the place, competing ones side by side", () => {
    const veneto = proposalsCovering(["iso_3166_2:IT-34", "wikidata:Q1243"]).map((p) => p.slug);
    expect(veneto).toEqual(expect.arrayContaining(["veneto", "padania"]));
  });

  it("matches a place known by another scheme, and nothing for a place no proposal covers", () => {
    expect(proposalsCovering(["bfs_canton:26"]).map((p) => p.slug)).toEqual(
      expect.arrayContaining(["jura", "moutier"]),
    );
    expect(proposalsCovering(["iso_3166_2:IT-62"])).toEqual([]);
  });
});
