/**
 * A fund founded for a place is offered on that place's page and on the pages
 * of the places inside it, and nowhere else; a bound fund links to its wallet
 * on OrangeCat. Needs a database with the Swiss pack (`INTEGRATION=1`).
 */
import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { organizations } from "@/lib/db/schema";
import { placesConfig } from "@/lib/config/places";
import { createOrganization } from "@/lib/domain/organization";
import { findPlace } from "../paths";
import { loadChainFunds } from "../place-fund";

const RUN = process.env.INTEGRATION === "1";
const CITY = "switzerland/zurich/bezirk-zurich/zurich";
const CANTON = "switzerland/zurich";

const PACK = placesConfig.packs.find((p) => p.key === "switzerland");
const idOf = async (path: string) => (await findPlace(db, placesConfig, path))!.id;

describe.skipIf(!RUN)("who a person can pay for a place", () => {
  it("offers the canton's fund on the city's page, under the canton", async () => {
    const slug = `fund-${randomUUID().slice(0, 8)}`;
    const made = await createOrganization({
      slug,
      name: "Fund for the canton",
      actorId: `actor-${randomUUID()}`,
      founderName: "Ada",
      kind: "local_fund",
      place: { country_code: "CH", region: "Zürich", locality: "Zürich" },
      placeId: await idOf(CANTON),
    });
    expect(made.created).toBe(true);
    // As if bound to an OrangeCat group: its address makes it givable.
    await db
      .update(organizations)
      .set({ orangecatGroupSlug: "zh-fund" })
      .where(eq(organizations.slug, slug));

    const chain = await loadChainFunds(db, await idOf(CITY), "de", PACK);
    expect(chain[0]?.path).toBe(CITY);
    expect(chain.map((p) => p.level)).toEqual(["Gemeinde", "Bezirk", "Kanton", "Bund"]);
    const canton = chain.find((p) => p.path === CANTON);
    const fund = canton?.funds.find((f) => f.slug === slug);
    expect(fund?.giveHref).toMatch(/\/groups\/zh-fund$/);
    expect(chain[0]?.funds.some((f) => f.slug === slug)).toBe(false);
  });

  it("lists every place up to the country, nearest first", async () => {
    const chain = await loadChainFunds(db, await idOf(CITY), "de", PACK);
    expect(chain.map((p) => p.path)).toEqual([
      CITY,
      "switzerland/zurich/bezirk-zurich",
      CANTON,
      "switzerland",
    ]);
  });
});
