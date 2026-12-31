/** Needs and offers against a real database. Runs only with INTEGRATION=1. */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "@/lib/db/client";
import { wants } from "@/lib/db/wants-schema";
import { createProfile, deleteProfile } from "@/lib/people/store";
import { report, reportsIn } from "../reports";
import { saidIn, sayNeed, sayOffer, WantError } from "../store";

const DAY = "2026-12-29";
const need = (device: string, on = true) => ({ town: "vaduz", want: "customers", device, on });

describe.runIf(process.env.INTEGRATION === "1")("wants", () => {
  it("counts one device once and lets it take its word back", async () => {
    const before = (await saidIn(db, "vaduz")).customers?.need ?? 0;
    const device = randomUUID();
    await sayNeed(db, need(device), DAY);
    await sayNeed(db, need(device), DAY);
    expect((await saidIn(db, "vaduz")).customers!.need).toBe(before + 1);
    await sayNeed(db, need(device, false), DAY);
    expect((await saidIn(db, "vaduz")).customers?.need ?? 0).toBe(before);
  });

  it("shows an offer under its own profile only, and not after the profile is gone", async () => {
    const me = randomUUID();
    const handle = `w-${randomUUID().slice(0, 8)}`;
    const { id } = await createProfile(db, me, { name: "Muster", bio: "", handle });
    const offer = { town: "vaduz", want: "staff", accountId: me, profileId: id, on: true };
    await expect(sayOffer(db, { ...offer, accountId: randomUUID() }, DAY)).rejects.toThrow(
      WantError,
    );
    await sayOffer(db, offer, DAY);
    expect((await saidIn(db, "vaduz")).staff!.offers).toContainEqual({ name: "Muster", handle });
    await deleteProfile(db, me, id);
    // Not only hidden from view: the row is gone.
    expect(await db.select().from(wants).where(eq(wants.who, id))).toEqual([]);
    expect((await saidIn(db, "vaduz")).staff?.offers ?? []).not.toContainEqual({
      name: "Muster",
      handle,
    });
  });

  it("takes only our own towns and wants", async () => {
    await expect(sayNeed(db, { ...need(randomUUID()), want: "anything" }, DAY)).rejects.toThrow(
      WantError,
    );
  });
});

describe.runIf(process.env.INTEGRATION === "1")("residents' numbers", () => {
  it("counts a device once, keeps the middle and takes a report back", async () => {
    const want = "marry";
    const before = (await reportsIn(db, "vaduz"))[want]?.n ?? 0;
    const device = randomUUID();
    const said = { town: "vaduz", want, device, cost: 100, days: null };
    await report(db, said, DAY);
    await report(db, { ...said, cost: 200 }, DAY);
    expect((await reportsIn(db, "vaduz"))[want]!.n).toBe(before + 1);
    await report(db, { ...said, cost: null }, DAY);
    expect((await reportsIn(db, "vaduz"))[want]?.n ?? 0).toBe(before);
  });
});
