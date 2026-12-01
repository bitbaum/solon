/**
 * A group founded for a place is listed on that place's page and on the pages
 * of the places it lies in, and nowhere else. Needs a database with the Swiss
 * pack loaded (`INTEGRATION=1`).
 */
import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { jurisdictions, organizationPlaces } from "@/lib/db/places-schema";
import { placesConfig } from "@/lib/config/places";
import { createOrganization } from "@/lib/domain/organization";
import { findPlace } from "@/lib/places/paths";
import { loadPlaceGroups, placeForGroup } from "@/lib/places/groups";

const RUN = process.env.INTEGRATION === "1";
const CITY = "switzerland/zurich/bezirk-zurich/zurich";
const DISTRICT = "switzerland/zurich/bezirk-zurich";
const OTHER = "switzerland/bern";

async function placeOf(path: string) {
  const found = await findPlace(db, placesConfig, path);
  if (!found) throw new Error(`no place at ${path}`);
  return { id: found.id, slugPath: path };
}

describe.skipIf(!RUN)("groups founded for a place", () => {
  it("is listed on its place and on the places it lies in, not elsewhere", async () => {
    const city = await placeOf(CITY);
    const slug = `wk-${randomUUID().slice(0, 8)}`;
    const made = await createOrganization({
      slug,
      name: "Quartierverein Test",
      actorId: `actor-${randomUUID()}`,
      founderName: "Ada",
      kind: "town",
      place: { country_code: "CH", region: "Zürich", locality: "Zürich" },
      placeId: city.id,
    });
    expect(made.created).toBe(true);

    const here = await loadPlaceGroups(db, city, "de", ["de"]);
    const mine = here.groups.find((g) => g.slug === slug);
    expect(mine).toMatchObject({ kind: "town", members: 1, open: 0, within: null });

    const above = await loadPlaceGroups(db, await placeOf(DISTRICT), "de", ["de"]);
    expect(above.groups.find((g) => g.slug === slug)?.within).toBe("Zürich");

    const elsewhere = await loadPlaceGroups(db, await placeOf(OTHER), "de", ["de"]);
    expect(elsewhere.groups.some((g) => g.slug === slug)).toBe(false);
  });

  it("stores no link when the founding is refused", async () => {
    const city = await placeOf(CITY);
    const before = await db
      .select()
      .from(organizationPlaces)
      .where(eq(organizationPlaces.jurisdictionId, city.id));
    const refused = await createOrganization({
      slug: "x", // too short: refused before anything is written
      name: "Refused",
      actorId: `actor-${randomUUID()}`,
      founderName: "Ada",
      placeId: city.id,
    });
    expect(refused.created).toBe(false);
    const after = await db
      .select()
      .from(organizationPlaces)
      .where(eq(organizationPlaces.jurisdictionId, city.id));
    expect(after.length).toBe(before.length);
  });

  it("gives the founding form the place's name, where it lies and the three words a group stores", async () => {
    const place = await placeForGroup(db, placesConfig, CITY, "de");
    expect(place).toMatchObject({
      path: CITY,
      name: "Zürich",
      country_code: "CH",
      region: "Zürich",
      locality: "Zürich",
    });
    expect(place?.where).toContain("Schweiz");
    expect(await placeForGroup(db, placesConfig, "nowhere/at-all", "de")).toBeNull();
  });
});
