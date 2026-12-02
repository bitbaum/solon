import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { importBatchSchema, refKey, type ImportBatch } from "@/lib/places/importer/batch";
import { hierarchyProblems } from "@/lib/places/invariants";

/** The repository's batch files that hold a whole pack's places: its root among them. */
const packFiles = PLACES_REPO_FILES.filter((r) => r.file.endsWith(".json")).flatMap((r) => {
  const source = placesConfig.sources.find((s) => s.key === r.source);
  if (source?.adapter !== "fixture") return [];
  const batch = importBatchSchema.parse(JSON.parse(readFileSync(r.file, "utf-8")));
  const pack = placesConfig.packs.find((p) => p.key === batch.pack);
  const root = pack?.levels.find((l) => l.parent === null && !l.overlaps);
  if (!pack || !root || !batch.jurisdictions.some((j) => j.levelKey === root.key)) return [];
  return [{ file: r.file, pack, batch }];
});

function partOf(batch: ImportBatch) {
  const ids = new Set(batch.jurisdictions.map((j) => refKey(j.ref)));
  return batch.relations
    .filter((r) => r.relation === "part_of" && ids.has(refKey(r.from)) && ids.has(refKey(r.to)))
    .map((r) => ({ childId: refKey(r.from), parentId: refKey(r.to) }));
}

describe("Places batch files that hold a whole pack", () => {
  it("are found", () => {
    expect(packFiles.length).toBeGreaterThan(0);
  });

  it.each(packFiles.map((f) => [f.file, f] as const))(
    "%s: every place sits where its pack's levels say",
    (_, { pack, batch }) => {
      const nodes = batch.jurisdictions.map((j) => ({
        id: refKey(j.ref),
        levelKey: j.levelKey ?? null,
        label: refKey(j.ref),
      }));
      expect(hierarchyProblems(pack, nodes, partOf(batch))).toEqual([]);
    },
  );

  it.each(packFiles.map((f) => [f.file, f] as const))(
    "%s: an overlap starts at a level that overlaps and ends at the level it overlaps",
    (_, { pack, batch }) => {
      const levelOf = new Map(batch.jurisdictions.map((j) => [refKey(j.ref), j.levelKey]));
      const wrong = batch.relations
        .filter((r) => r.relation === "overlaps")
        .filter((r) => {
          const from = pack.levels.find((l) => l.key === levelOf.get(refKey(r.from)));
          return !from?.overlaps || from.overlaps !== levelOf.get(refKey(r.to));
        });
      expect(wrong).toEqual([]);
    },
  );

  it.each(packFiles.map((f) => [f.file, f] as const))(
    "%s: every code is of a scheme the pack names, in the scheme's form",
    (_, { pack, batch }) => {
      const schemes = new Map(placesConfig.identifierSchemes.map((s) => [s.key, s]));
      const bad = batch.jurisdictions
        .flatMap((j) => [j.ref, ...j.identifiers])
        .filter((ref) => {
          const scheme = schemes.get(ref.scheme);
          return (
            !scheme ||
            !pack.identifierSchemes.includes(ref.scheme) ||
            !new RegExp(`^(?:${scheme.pattern})$`).test(ref.value)
          );
        });
      expect(bad).toEqual([]);
    },
  );
});

describe("Italy's pack file", () => {
  const italy = packFiles.find((f) => f.pack.key === "italy")!;
  const byRef = new Map(italy.batch.jurisdictions.map((j) => [refKey(j.ref), j]));
  const parent = new Map(partOf(italy.batch).map((e) => [e.childId, e.parentId]));
  const chain = (ref: string) => {
    const names: string[] = [];
    for (let at: string | undefined = ref; at; at = parent.get(at)) {
      names.push(byRef.get(at)!.names[0]!.name);
    }
    return names;
  };
  const comune = (code: string) => refKey({ scheme: "it_istat_code", value: code });
  const count = (level: string) =>
    italy.batch.jurisdictions.filter((j) => j.levelKey === level).length;

  it("holds ISTAT's 20 regions, 110 units and 7,894 comuni of 2 December 2026", () => {
    expect([count("regione"), count("supra_municipal"), count("comune")]).toEqual([20, 110, 7894]);
  });

  it("keeps every region by the ISO 3166-2 code the world pack held it by", () => {
    const regions = italy.batch.jurisdictions.filter((j) => j.levelKey === "regione");
    expect(regions.map((j) => j.ref.value).sort()).toEqual(
      ["21", "23", "25", "32", "34", "36", "42", "45", "52", "55"]
        .concat(["57", "62", "65", "67", "72", "75", "77", "78", "82", "88"])
        .map((n) => `IT-${n}`),
    );
  });

  it("puts Genova, Cagliari and Bolzano/Bozen in their unit and region", () => {
    expect(chain(comune("010025"))).toEqual(["Genova", "Genova", "Liguria", "Italia"]);
    expect(chain(comune("118006"))).toEqual(["Cagliari", "Cagliari", "Sardegna", "Italia"]);
    expect(chain(comune("021008"))).toEqual([
      "Bolzano",
      "Bolzano/Bozen",
      "Trentino-Alto Adige/Südtirol",
      "Italia",
    ]);
    const bolzano = byRef.get(comune("021008"))!.names.filter((n) => n.nameType === "self");
    expect(bolzano.map((n) => [n.locale, n.name])).toEqual([
      ["it", "Bolzano"],
      ["de", "Bozen"],
    ]);
  });
});
