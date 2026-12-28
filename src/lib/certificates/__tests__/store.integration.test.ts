/**
 * Certificates against a real database: what one person writes down and gives,
 * what a stranger with the code reads, that only the giver can stop one, and
 * what stays when an account goes. Runs only with INTEGRATION=1.
 */
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { db } from "@/lib/db/client";
import {
  accept,
  addKind,
  certificateBy,
  CertificateError,
  closeKind,
  give,
  kindById,
  leaveCertifier,
  openKinds,
  ownWork,
  setCertifierHidden,
  stop,
} from "../store";

const someone = (domain: string | null = null) => ({ accountId: randomUUID(), domain });
const DAY = "2026-12-28";
const wall = {
  what: "Paint a wall",
  asks: "- no stains\n- clean up",
  price: "50 francs",
  law: "no",
};
const first = { ...wall, name: "Muster Painting", reach: "044 000 00 00" };
const refused = async (act: Promise<unknown>) =>
  act.then(
    () => "allowed",
    (e: unknown) => (e instanceof CertificateError ? e.problem : String(e)),
  );

describe.runIf(process.env.INTEGRATION === "1")("certificates", () => {
  it("gives one that a stranger reads by its code, and stops it for good", async () => {
    const me = someone("muster.example");
    const kindId = await addKind(db, me, first);
    const code = await give(db, me, { kindId, holder: "Anna Muster", paidBy: "holder" }, DAY);
    const read = await certificateBy(db, code);
    expect(read).toMatchObject({
      holder: "Anna Muster",
      paidBy: "holder",
      givenOn: DAY,
      stoppedOn: null,
      kind: {
        title: "Paint a wall",
        asks: ["no stains", "clean up"],
        given: 1,
        stopped: 0,
        by: { name: "Muster Painting", domain: "muster.example" },
      },
    });
    const other = someone();
    expect(await refused(stop(db, other, { code, forget: true }, DAY))).toBe("gone");
    expect(await refused(give(db, other, { kindId, holder: "X Y", paidBy: "holder" }, DAY))).toBe(
      "gone",
    );
    await stop(db, me, { code, forget: false }, DAY);
    await stop(db, me, { code, forget: true }, "2026-12-29");
    expect(await certificateBy(db, code)).toMatchObject({ holder: "", stoppedOn: DAY });
    expect((await kindById(db, kindId))?.stopped).toBe(1);
  });

  it("asks who somebody is once, and refuses an authority's name", async () => {
    const me = someone();
    expect(await refused(addKind(db, me, wall))).toBe("name");
    expect(await refused(addKind(db, me, { ...first, name: "Kanton Zürich" }))).toBe("official");
    expect(await refused(addKind(db, me, { ...first, law: "" }))).toBe("law");
    await addKind(db, me, first);
    await addKind(db, me, { ...wall, what: "Paint a door" });
    expect((await ownWork(db, me.accountId))?.kinds).toHaveLength(2);
  });

  it("is accepted by a firm once, however many say so, and only from its own address", async () => {
    const me = someone();
    const kindId = await addKind(db, me, first);
    expect(await refused(accept(db, someone(), { kindId, accepts: true }))).toBe("workMail");
    await accept(db, someone("firm.example"), { kindId, accepts: true });
    await accept(db, someone("firm.example"), { kindId, accepts: true });
    expect((await kindById(db, kindId))?.acceptors).toEqual(["firm.example"]);
    await accept(db, someone("firm.example"), { kindId, accepts: false });
    expect((await kindById(db, kindId))?.acceptors).toEqual([]);
  });

  it("is gone from the site with its certifier, and comes back with them", async () => {
    const me = someone();
    const kindId = await addKind(db, me, first);
    const code = await give(db, me, { kindId, holder: "Anna", paidBy: "nobody" }, DAY);
    await setCertifierHidden(db, kindId, true);
    expect(await certificateBy(db, code)).toBeNull();
    expect((await openKinds(db)).some((k) => k.id === kindId)).toBe(false);
    expect((await kindById(db, kindId, true))?.by.hidden).toBe(true);
    expect(await refused(give(db, me, { kindId, holder: "B", paidBy: "nobody" }, DAY))).toBe(
      "gone",
    );
    await setCertifierHidden(db, kindId, false);
    expect(await certificateBy(db, code)).not.toBeNull();
  });

  it("closed or without its account, gives nothing new and keeps what was given", async () => {
    const me = someone();
    const kindId = await addKind(db, me, first);
    const code = await give(db, me, { kindId, holder: "Anna", paidBy: "employer" }, DAY);
    await closeKind(db, me, kindId);
    expect(await refused(give(db, me, { kindId, holder: "B", paidBy: "holder" }, DAY))).toBe(
      "gone",
    );
    await leaveCertifier(db, me.accountId);
    expect(await ownWork(db, me.accountId)).toBeNull();
    expect(await certificateBy(db, code)).toMatchObject({
      holder: "Anna",
      kind: { by: { reach: "" } },
    });
  });
});
