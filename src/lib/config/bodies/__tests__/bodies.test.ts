import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BODY_KINDS,
  PLACE_BODIES,
  bodiesOfAuthority,
  bodiesOfKinds,
  bodiesOfPlace,
  bodyName,
  bodyPublisher,
  bodySite,
  type BodyLink,
  type PlaceBody,
} from "@/lib/config/bodies";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { OFFICIAL_ROUTES } from "@/lib/config/law/routes";
import { placesConfig } from "@/lib/config/places";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { WORLD } from "@/lib/config/world";
import { fixtureAdapter } from "@/lib/places/adapters/fixture";
import { holdersOf, resolveAuthority, type Holder } from "@/lib/places/authority-places";

/**
 * The bodies of a place (docs/design/2026-12-bodies.md): one shape, hung off
 * the places graph by the place's identifier, every address read on a stated
 * day and typed in exactly one module.
 */
const linksOf = (body: PlaceBody): BodyLink[] =>
  [body.website, body.members, body.publishes].flatMap((link) => (link ? [link] : []));
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Every source and data file of the app, tests apart: where an address could be typed a second time. */
function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__tests__" || entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(path, out);
    else if (/\.(ts|tsx|json)$/.test(entry.name)) out.push(path);
  }
  return out;
}

describe("the bodies of a place", () => {
  it("have unique keys, a kind of the closed list, and a name in their own language and in English", () => {
    const keys = PLACE_BODIES.map((b) => b.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const body of PLACE_BODIES) {
      expect(BODY_KINDS, body.key).toContain(body.kind);
      expect(body.name.en.trim(), body.key).not.toBe("");
      expect(body.name[body.language]?.trim() ?? "", `${body.key}: ${body.language}`).not.toBe("");
    }
  });

  it("belong to a place Places can find: a registered identifier, a value that fits it", () => {
    for (const body of PLACE_BODIES) {
      const scheme = placesConfig.identifierSchemes.find((s) => s.key === body.place.scheme);
      expect(scheme, `${body.key}: scheme ${body.place.scheme}`).toBeDefined();
      expect(scheme!.retired, `${body.key}: retired scheme`).toBeUndefined();
      expect(
        new RegExp(`^(?:${scheme!.pattern})$`).test(body.place.value),
        `${body.key}: ${body.place.value}`,
      ).toBe(true);
    }
  });

  it("resolve: a country by a code of the world's countries, any other place to exactly one jurisdiction the repository holds", () => {
    const regions = new Set(WORLD.map((w) => w.code));
    const holders: Holder[] = holdersOf(
      PLACES_REPO_FILES.filter(
        (r) => placesConfig.sources.find((x) => x.key === r.source)?.adapter === "fixture",
      ).map((r) => fixtureAdapter.schema.parse(JSON.parse(readFileSync(r.file, "utf8")))),
    );
    for (const body of PLACE_BODIES) {
      if (body.place.scheme === "iso_3166_1") {
        expect(regions.has(body.place.value), body.key).toBe(true);
      } else {
        expect(resolveAuthority(body.place, holders), body.key).toHaveLength(1);
      }
    }
  });

  it("state no level, no parent and no person of their own: only the fields of the shape", () => {
    const allowed = new Set([
      "key",
      "place",
      "kind",
      "name",
      "language",
      "website",
      "members",
      "publishes",
    ]);
    const levelKeys = new Set(placesConfig.packs.flatMap((p) => p.levels.map((l) => l.key)));
    const bodyKeys = new Set(PLACE_BODIES.map((b) => b.key));
    for (const body of PLACE_BODIES) {
      for (const [field, value] of Object.entries(body)) {
        expect(allowed.has(field), `${body.key}.${field}`).toBe(true);
        if (typeof value !== "string" || field === "key") continue;
        expect(bodyKeys.has(value), `${body.key}.${field} names another body`).toBe(false);
        expect(levelKeys.has(value), `${body.key}.${field} is a level of a pack`).toBe(false);
      }
    }
  });

  it("give every address over https with the day it was read", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const body of PLACE_BODIES) {
      for (const link of linksOf(body)) {
        expect(new URL(link.url).protocol, `${body.key}: ${link.url}`).toBe("https:");
        expect(link.readOn, `${body.key}: ${link.url}`).toMatch(ISO_DAY);
        expect(link.readOn <= today, `${body.key}: read in the future`).toBe(true);
      }
    }
  });

  it("link a body's members on the body's own site", () => {
    for (const body of PLACE_BODIES) {
      const own = new URL(body.website.url).host;
      if (body.members) expect(new URL(body.members.url).host, body.key).toBe(own);
    }
  });

  it("type no address in two modules: each is written in exactly one file of the app", () => {
    const files = sourceFiles("src").map((path) => ({ path, text: readFileSync(path, "utf8") }));
    const urls = [...new Set(PLACE_BODIES.flatMap((body) => linksOf(body).map((l) => l.url)))];
    for (const url of urls) {
      const typedIn = files
        .filter(({ text }) => ['"', "'", "`"].some((q) => text.includes(`${q}${url}${q}`)))
        .map(({ path }) => path);
      expect(typedIn, url).toHaveLength(1);
    }
  });

  it("name a publisher through the body: no configuration types a body's name as one again", () => {
    // The law readers' own rows are where two of the names are stated, and the bodies read them.
    const owners = ["src/lib/config/law/index.ts", "src/lib/config/bodies/"];
    const names = PLACE_BODIES.flatMap((b) => Object.values(b.name));
    const typed = sourceFiles("src/lib/config")
      .filter((path) => !owners.some((o) => path.startsWith(o)))
      .flatMap((path) => {
        const text = readFileSync(path, "utf8");
        return names
          .filter((n) =>
            ['"', "`"].some((q) =>
              ["publisher", "title"].some((f) =>
                new RegExp(`\\b${f}:\\s*${q}${n}[:;"\`]`).test(text),
              ),
            ),
          )
          .map((n) => `${path}: ${n}`);
      });
    expect(typed).toEqual([]);
  });
});

describe("asking for a place's bodies", () => {
  it("by the place's identifiers: its own, in the order of the kinds, none inherited", () => {
    const some = PLACE_BODIES[0]!;
    const ref = `${some.place.scheme}:${some.place.value}`;
    const found = bodiesOfPlace(["made_up:1", ref]);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((b) => `${b.place.scheme}:${b.place.value}` === ref)).toBe(true);
    const order = found.map((b) => BODY_KINDS.indexOf(b.kind));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(bodiesOfPlace([])).toEqual([]);
    expect(bodiesOfPlace(["made_up:1"])).toEqual([]);
  });

  it("by law authority: the place's bodies, an empty list for a place with none, null for no place", () => {
    const placeless = LAW_AUTHORITIES.find((a) => a.place === null)!;
    expect(bodiesOfAuthority(placeless.key)).toBeNull();
    expect(bodiesOfAuthority("no-such-authority")).toBeNull();
    const recorded = new Set(PLACE_BODIES.map((b) => `${b.place.scheme}:${b.place.value}`));
    const without = LAW_AUTHORITIES.find(
      (a) => a.place && !recorded.has(`${a.place.scheme}:${a.place.value}`),
    )!;
    expect(bodiesOfAuthority(without.key)).toEqual([]);
    const withSome = LAW_AUTHORITIES.find(
      (a) => a.place && recorded.has(`${a.place.scheme}:${a.place.value}`),
    )!;
    expect(bodiesOfAuthority(withSome.key)!.length).toBeGreaterThan(0);
  });

  it("names a body by its own name, with the reader's language or English beneath", () => {
    const body = PLACE_BODIES.find((b) => b.language !== "en")!;
    const own = body.name[body.language]!;
    expect(bodyName(body, "en")).toEqual({ own, lang: body.language, gloss: body.name.en });
    expect(bodyName(body, body.language)).toEqual({ own, lang: body.language, gloss: null });
    // A language nothing is recorded in reads the English.
    expect(bodyName(body, "xx").gloss).toBe(body.name.en);
  });

  it("gives a body's site to a module that cites it, and fails loudly for a body nobody recorded", () => {
    const body = PLACE_BODIES[0]!;
    expect(bodySite(body.key)).toBe(body.website.url);
    expect(() => bodySite("no-such-body")).toThrow();
  });

  it("names a body as the publisher of a text, in English or its own language", () => {
    const body = PLACE_BODIES.find((b) => b.language !== "en")!;
    expect(bodyPublisher(body.key)).toBe(body.name.en);
    expect(bodyPublisher(body.key, "a law")).toBe(`${body.name.en}: a law`);
    expect(bodyPublisher(body.key, undefined, body.language)).toBe(body.name[body.language]);
    expect(() => bodyPublisher(body.key, undefined, "xx")).toThrow(/no name/);
    expect(() => bodyPublisher("no-such-body")).toThrow();
  });
});

describe("official routes and the bodies they name", () => {
  const naming = OFFICIAL_ROUTES.filter((r) => r.startedBy?.length);

  it("name kinds of the closed list, each once", () => {
    expect(naming.length).toBeGreaterThan(0);
    for (const route of naming) {
      expect(new Set(route.startedBy).size, route.key).toBe(route.startedBy!.length);
      for (const kind of route.startedBy!) expect(BODY_KINDS, route.key).toContain(kind);
    }
  });

  it("reach the recorded body of each kind for the route's own place, and nothing of another place", () => {
    let linked = 0;
    for (const route of naming) {
      const place = LAW_AUTHORITIES.find((a) => a.key === route.authority)?.place;
      const bodies = bodiesOfKinds(route.authority, route.startedBy!);
      linked += bodies.length;
      for (const body of bodies) {
        expect(route.startedBy, route.key).toContain(body.kind);
        expect(body.place, route.key).toEqual(place);
      }
    }
    expect(linked).toBeGreaterThan(0);
    // A route that names no kind links nothing.
    const silent = OFFICIAL_ROUTES.find((r) => !r.startedBy)!;
    expect(bodiesOfKinds(silent.authority, silent.startedBy ?? [])).toEqual([]);
  });
});
