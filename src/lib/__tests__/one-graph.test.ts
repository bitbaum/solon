import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAW_AUTHORITIES, unionMembers } from "@/lib/config/law";
import { placesConfig } from "@/lib/config/places";
import {
  ONE_HIERARCHY_KEPT,
  ONE_HIERARCHY_PLACES,
  ONE_HIERARCHY_ROOTS,
} from "@/lib/config/places/one-hierarchy";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { GOVERNED_TOWNS } from "@/lib/config/places/towns";
import { UNIONS, unionOfKey, unionsOf } from "@/lib/config/places/unions";
import { WORLD } from "@/lib/config/world";
import { GOVERNMENTS, aboveOf, governmentOf, lineOf } from "@/lib/government/governments";
import { levelAt, placeLevelOf } from "@/lib/government/place-level";
import { authorityOf, chainOf, levelOf, parentOf, unionOf } from "@/lib/law/places";
import { fixtureAdapter } from "@/lib/places/adapters/fixture";
import { findHierarchyClaims, levelKeysOf } from "@/lib/places/guards/one-hierarchy";
import { scanOneHierarchy } from "@/lib/places/guards/one-hierarchy-scan";

/**
 * One hierarchy of places (docs/design/2026-12-one-graph.md): who sits inside whom, what a level
 * is called and who is a member of what are stated once, in Places. The rule and its guard arrive
 * together (docs/design/2026-09-places-and-jurisdictions.md, principle 11).
 */
const levelKeys = levelKeysOf(placesConfig);
const claims = (source: string, keys: ReadonlySet<string> = levelKeys) =>
  findHierarchyClaims("made-up.ts", source, keys).map((f) => f.claim);
// Made-up words, so the cases stand whatever the packs call their levels.
const made = new Set(["shire", "parish", "realm"]);

describe("the guard: what states a hierarchy of its own", () => {
  it("a closed list of level words, as a type or as a constant", () => {
    expect(claims(`interface G { tier: "realm" | "shire" | "parish" }`, made)).toEqual(["levels"]);
    expect(claims(`const TIERS = ["shire", "parish", "other"] as const;`, made)).toEqual([
      "levels",
    ]);
    // Whatever the field is called: the words are what is recognised.
    expect(claims(`type Rank = "shire" | "parish";`, made)).toEqual(["levels"]);
  });

  it("the level list the services had, by the packs' own keys", () => {
    const some = [...levelKeys].slice(0, 2);
    expect(
      claims(`interface G { level: "country" | "${some[0]}" | "${some[1]}" | "city" }`),
    ).toEqual(["levels"]);
  });

  it("a parent named by a field, in the type and in each row", () => {
    expect(claims(`interface G { within?: string }`)).toEqual(["parent"]);
    expect(claims(`const g = { id: "a", within: "b" };`)).toEqual(["parent"]);
  });

  it("a list of countries, also one written in two halves", () => {
    expect(claims(`const u = { members: ["AT", "BE", "BG", "CY", "CZ"] };`)).toEqual(["members"]);
    expect(claims(`const anyName = [...["AT", "BE", "BG"], ...["CY", "CZ", "DE"]];`)).toEqual([
      "members",
    ]);
  });

  it("lets through what is none of these", () => {
    // One level word beside words of another kind, a path of bodies, a few countries, a sentence.
    expect(claims(`type Kind = "shire" | "open" | "closed";`, made)).toEqual([]);
    expect(claims(`const office = { within: ["Stadt", "Amt"] };`)).toEqual([]);
    expect(claims(`const near = ["AT", "DE", "LI"];`)).toEqual([]);
    expect(
      claims(`const text = "It lies within the canton, AT or BE or CH or DE or FR.";`),
    ).toEqual([]);
  });

  it("finds nothing in the repository but what is kept with a reason, and every reason still holds", () => {
    const report = scanOneHierarchy({
      cwd: process.cwd(),
      roots: ONE_HIERARCHY_ROOTS,
      places: ONE_HIERARCHY_PLACES,
      kept: ONE_HIERARCHY_KEPT,
      levelKeys,
    });
    expect(report.files).toBeGreaterThan(500);
    expect(report.problems).toEqual([]);
    expect(report.stale).toEqual([]);
    for (const kept of ONE_HIERARCHY_KEPT) expect(kept.why.length, kept.file).toBeGreaterThan(30);
  });
});

/** A field by another name is the same statement: these read the values, not the names. */
describe("the registries: no row says where it sits", () => {
  const strings = (row: object) =>
    Object.entries(row).flatMap(([field, value]) =>
      typeof value === "string" ? [{ field, value }] : [],
    );

  it("no government names another government or a level", () => {
    const ids = new Set(GOVERNMENTS.map((g) => g.id));
    for (const g of GOVERNMENTS) {
      for (const { field, value } of strings(g)) {
        // Its address and its place are its own; the place is the one statement of where it sits.
        if (field === "id" || field === "path") continue;
        expect(ids.has(value), `${g.id}.${field} names the government ${value}`).toBe(false);
        expect(levelKeys.has(value), `${g.id}.${field} names the level ${value}`).toBe(false);
      }
    }
  });

  it("no law authority names another but by `within`, and none lists countries", () => {
    const keys = new Set(LAW_AUTHORITIES.map((a) => a.key));
    for (const a of LAW_AUTHORITIES) {
      for (const { field, value } of strings(a)) {
        if (field === "key" || field === "within") continue;
        expect(keys.has(value), `${a.key}.${field} names the authority ${value}`).toBe(false);
      }
      for (const [field, value] of Object.entries(a)) {
        expect(Array.isArray(value), `${a.key}.${field} is a list`).toBe(false);
      }
    }
  });
});

describe("a government's place says its level and what is above it", () => {
  it("every government's path is a place of a country pack, at one of its levels", () => {
    for (const g of GOVERNMENTS) {
      const at = placeLevelOf(g);
      expect(at, g.path).not.toBeNull();
      expect(at!.pack.levels).toContain(at!.level);
    }
  });

  it("the government above is the nearest whose place this one lies in, at a level above its own", () => {
    for (const g of GOVERNMENTS) {
      const above = aboveOf(g);
      const here = placeLevelOf(g)!;
      if (!above) {
        // The top of a line is its country: the root of its pack.
        expect(here.level.parent, g.id).toBeNull();
        continue;
      }
      expect(g.path.startsWith(`${above.path}/`), g.id).toBe(true);
      const up = placeLevelOf(above)!;
      expect(up.pack, g.id).toBe(here.pack);
      // Walking up the pack from here meets it.
      const ancestors: string[] = [];
      for (let key = here.level.parent; key;) {
        ancestors.push(key);
        key = here.pack.levels.find((l) => l.key === key)?.parent ?? null;
      }
      expect(ancestors, g.id).toContain(up.level.key);
    }
  });

  it("no two governments speak for one place, and a line ends at one country", () => {
    expect(new Set(GOVERNMENTS.map((g) => g.path)).size).toBe(GOVERNMENTS.length);
    for (const g of GOVERNMENTS) expect(aboveOf(lineOf(g).at(-1)!), g.id).toBeNull();
  });

  it("a path that leaves the pack's one line has no level here: the database says", () => {
    const g = GOVERNMENTS.find((x) => !aboveOf(x))!;
    const deepest = placesConfig.packs.reduce((n, p) => Math.max(n, p.levels.length), 0);
    expect(levelAt(`${g.path}${"/x".repeat(deepest)}`)).toBeNull();
    expect(levelAt("no-such-country")).toBeNull();
  });

  it("a town is paid in its country's currency, as the pack says", () => {
    for (const town of GOVERNED_TOWNS) {
      const pack = placeLevelOf(governmentOf(town.government)!)!.pack;
      expect(town.currency, town.slug).toBe(pack.currency);
    }
  });
});

describe("unions: one list of members", () => {
  const codes = new Set(WORLD.map((w) => w.code));

  it("every member is a country of the world, once, and the list is dated", () => {
    for (const union of UNIONS) {
      expect(union.key).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(union.since).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Set(union.members).size, union.key).toBe(union.members.length);
      for (const member of union.members) expect(codes.has(member), member).toBe(true);
      for (const member of union.members) expect(unionsOf(member)).toContain(union);
    }
    expect(new Set(UNIONS.map((u) => u.key)).size).toBe(UNIONS.length);
  });

  it("the law of a union is one authority, which reads its members from that list", () => {
    const speaking = LAW_AUTHORITIES.filter((a) => a.union);
    expect(new Set(speaking.map((a) => a.union)).size).toBe(speaking.length);
    for (const authority of speaking) {
      const union = unionOfKey(authority.union!);
      expect(union, `${authority.key}: no union ${authority.union}`).toBeDefined();
      expect(unionMembers(authority)).toBe(union!.members);
      expect(levelOf(authority)).toBe("union");
      // No place of its own: it is above places, and a member's chain ends at it.
      expect(authority.place).toBeNull();
      for (const member of union!.members) expect(unionOf(member)).toBe(authority);
    }
    for (const a of LAW_AUTHORITIES.filter((x) => !x.union)) {
      expect(unionMembers(a), a.key).toBeUndefined();
    }
  });
});

/**
 * `within` is the one parent the law side still writes (ONE_HIERARCHY_KEPT). Where the
 * repository holds the place, Places must say the same: the place is part of the place of the
 * authority it is said to sit within, directly or through levels that make no law of their own.
 */
describe("a law authority's `within` against the places the repository holds", () => {
  const batches = PLACES_REPO_FILES.filter(
    (r) => placesConfig.sources.find((x) => x.key === r.source)?.adapter === "fixture",
  ).map((r) => fixtureAdapter.schema.parse(JSON.parse(readFileSync(r.file, "utf8"))));
  const id = (ref: { scheme: string; value: string }) => `${ref.scheme}:${ref.value}`;
  // Every identifier a place carries leads to the one it is stated by.
  const primary = new Map<string, string>();
  const partOf = new Map<string, string>();
  for (const batch of batches) {
    for (const j of batch.jurisdictions) {
      for (const ref of [j.ref, ...(j.identifiers ?? [])]) primary.set(id(ref), id(j.ref));
    }
    for (const r of batch.relations) {
      if (r.relation === "part_of" && !r.validTo) partOf.set(id(r.from), id(r.to));
    }
  }
  const above = (place: string): string[] => {
    const out: string[] = [];
    for (let at = partOf.get(place); at && !out.includes(at); at = partOf.get(at)) out.push(at);
    return out;
  };
  const held = LAW_AUTHORITIES.flatMap((a) => {
    const outer = a.within ? authorityOf(a.within) : undefined;
    const place = a.place && primary.get(id(a.place));
    const outerPlace = outer?.place && primary.get(id(outer.place));
    return a.within && place && outerPlace ? [{ a, place, outerPlace }] : [];
  });

  it("holds for every authority whose place and parent's place are in the repository's files", () => {
    // Liechtenstein's eleven communes, two Estonian cities and Vladikavkaz on 2026-12-31; a count
    // that falls means the join broke. The Swiss communes are not in the repository's files.
    expect(held.length).toBeGreaterThanOrEqual(14);
    for (const { a, place, outerPlace } of held) {
      expect(above(place), `${a.key} within ${a.within}`).toContain(outerPlace);
    }
  });

  it("names an authority that exists, is the parent the tree gives, and never loops", () => {
    for (const a of LAW_AUTHORITIES.filter((x) => x.within)) {
      expect(parentOf(a.key)?.key, a.key).toBe(a.within);
      expect(chainOf(a.key).length, a.key).toBeGreaterThan(1);
    }
  });
});
