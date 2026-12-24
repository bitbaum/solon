/**
 * Profiles against a real database: several names for one person, that nothing
 * stored pairs them, that a person counts once and speaks under one name on a
 * proposal, and that deleting leaves nothing to read.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { legalActVersions, legalActs, legalProvisions } from "@/lib/db/law-schema";
import { profileVoices, profiles } from "@/lib/db/people-schema";
import { sources } from "@/lib/db/places-schema";
import { fileAmendment, loadAmendment, readLog, recordSupport } from "@/lib/law/amend/store";
import { PROFILES_PER_ACCOUNT, retiredHandle } from "../owner";
import {
  createProfile,
  deleteProfile,
  deleteProfilesOf,
  hideName,
  loadPerson,
  namesOnProposal,
  ownParts,
  ownProfiles,
  setHidden,
  showName,
  updateProfile,
  voiceOn,
} from "../store";

const RUN = process.env.INTEGRATION === "1";

const person = () => {
  const actorId = randomUUID();
  return { accountId: randomUUID(), actor: { via: "account" as const, actorId } };
};
const handle = () => `t-${randomUUID().slice(0, 13)}`;
const make = (who: { accountId: string }, name = "Alberto Caeiro") =>
  createProfile(db, who.accountId, { handle: handle(), name, bio: "" });

/** A proposal filed by this person, on an act of its own. */
async function aProposal(author: ReturnType<typeof person>) {
  const [source] = await db
    .insert(sources)
    .values({
      sourceKey: "people-test",
      retrievedAt: new Date(),
      contentSha256: "c".repeat(64),
      snapshotKey: "memory/people-test",
      importerVersion: "test",
      licenceSpdx: "CC0-1.0",
    })
    .returning();
  const [act] = await db
    .insert(legalActs)
    .values({ authority: "gl", kind: "statute", inForce: true, sourceId: source!.id })
    .returning();
  const [version] = await db
    .insert(legalActVersions)
    .values({
      actId: act!.id,
      lang: "en",
      inForceFrom: "2026-01-01",
      status: "consolidated",
      format: "html",
      sourceId: source!.id,
    })
    .returning();
  await db.insert(legalProvisions).values({
    versionId: version!.id,
    ord: 1,
    path: "art_1",
    heading: "Art. 1",
    text: "Dogs pay a tax.",
  });
  const id = randomUUID();
  await fileAmendment(db, {
    id,
    actor: author.actor,
    actId: act!.id,
    lang: "en",
    title: "Fair dogs",
    rationale: "",
    changes: [{ op: "insert", after: "art_1", heading: "Art. 2", text: "Guide dogs pay none." }],
  });
  const view = (await loadAmendment(db, id))!;
  return { id, author: view.author, revisionId: view.revisions[0]!.id };
}

const refused = (work: Promise<unknown>) =>
  work.then(
    () => "allowed",
    (error: { problem?: string }) => error.problem,
  );

describe.skipIf(!RUN)("profiles", () => {
  it("holds several names for one person and stores nothing they share", async () => {
    const who = person();
    const made = [await make(who, "Ricardo Reis"), await make(who, "Álvaro de Campos")];
    const own = await ownProfiles(db, placesConfig, who.accountId, "en");
    expect(own.map((p) => p.name)).toEqual(["Álvaro de Campos", "Ricardo Reis"]);
    expect(await ownProfiles(db, placesConfig, person().accountId, "en")).toEqual([]);

    const rows = await db
      .select()
      .from(profiles)
      .where(
        inArray(
          profiles.id,
          made.map((m) => m.id),
        ),
      );
    const [a, b] = rows.map((r) => Object.values(r).filter((v) => v !== "" && v !== false));
    expect(a!.filter((v) => b!.includes(v))).toEqual([]);
    expect(JSON.stringify(rows)).not.toContain(who.accountId);
    expect(JSON.stringify(rows)).not.toContain(who.actor.actorId);
  });

  it("holds the limit when many are asked for at once, and frees a place when one goes", async () => {
    const who = person();
    const asked = await Promise.all(
      Array.from({ length: PROFILES_PER_ACCOUNT + 3 }, () => refused(make(who))),
    );
    expect(asked.filter((r) => r === "allowed")).toHaveLength(PROFILES_PER_ACCOUNT);
    expect(asked.filter((r) => r === "full")).toHaveLength(3);
    const [first] = await ownProfiles(db, placesConfig, who.accountId, "en");
    await deleteProfile(db, who.accountId, first!.id);
    expect(await refused(make(who))).toBe("allowed");
  });

  it("lets nobody change or use a profile that is not theirs", async () => {
    const who = person();
    const other = person();
    const { id } = await make(who);
    const said = { name: "Taken", bio: "", places: [] };
    expect(await refused(updateProfile(db, placesConfig, other.accountId, id, said))).toBe(
      "notYours",
    );
    expect(await refused(deleteProfile(db, other.accountId, id))).toBe("notYours");
    const proposal = await aProposal(other);
    expect(await refused(showName(db, other, { amendmentId: proposal.id, profileId: id }))).toBe(
      "notYours",
    );
  });

  it("puts no name to anything until asked, then one name a proposal, off again at will", async () => {
    const author = person();
    const proposal = await aProposal(author);
    const one = await make(author, "Bernardo Soares");
    const two = await make(author, "Vicente Guedes");
    const none = { author: null, supporters: [] };
    expect(await namesOnProposal(db, proposal, "en")).toEqual(none);

    const show = (profileId: string) =>
      showName(db, author, { amendmentId: proposal.id, profileId });
    await show(one.id);
    const soares = { handle: one.handle, name: "Bernardo Soares" };
    expect((await namesOnProposal(db, proposal, "en")).author).toEqual(soares);
    expect(await refused(show(two.id))).toBe("otherName");

    await hideName(db, author.actor.actorId, proposal.id);
    expect(await namesOnProposal(db, proposal, "en")).toEqual(none);
    // Off is not forgotten: the other name would still give both away.
    expect(await refused(show(two.id))).toBe("otherName");
    await show(one.id);

    // One person with two names stands behind it once.
    const support = { actor: author.actor, amendmentId: proposal.id, revision: 1 };
    expect((await recordSupport(db, { ...support, kind: "support" })).total).toBe(1);
    expect((await namesOnProposal(db, proposal, "en")).supporters).toEqual([soares]);
    const page = await loadPerson(db, placesConfig, one.handle, "en");
    expect(page!.proposed.map((p) => p.id)).toEqual([proposal.id]);
  });

  it("shows a supporter's name only while they stand behind it, and refuses a bystander", async () => {
    const proposal = await aProposal(person());
    const who = person();
    const { id, handle: address } = await make(who);
    const input = { amendmentId: proposal.id, profileId: id };
    expect(await refused(showName(db, who, input))).toBe("gone");
    const support = { actor: who.actor, amendmentId: proposal.id, revision: 1 };
    await recordSupport(db, { ...support, kind: "support" });
    await showName(db, who, input);
    expect((await loadPerson(db, placesConfig, address, "en"))!.supports).toHaveLength(1);
    await recordSupport(db, { ...support, kind: "withdraw" });
    expect((await namesOnProposal(db, proposal, "en")).supporters).toEqual([]);
    expect((await loadPerson(db, placesConfig, address, "en"))!.supports).toEqual([]);
  });

  it("finds what a person filed and supports, for them and nobody else", async () => {
    const who = person();
    const filed = await aProposal(who);
    const other = await aProposal(person());
    const support = { actor: who.actor, amendmentId: other.id, revision: 1 };
    await recordSupport(db, { ...support, kind: "support" });
    const mine = async () =>
      new Map((await ownParts(db, who.actor.actorId)).map((p) => [p.proposal.id, p.filed]));
    expect(await mine()).toEqual(
      new Map([
        [other.id, false],
        [filed.id, true],
      ]),
    );
    expect(await ownParts(db, person().actor.actorId)).toEqual([]);
    await recordSupport(db, { ...support, kind: "withdraw" });
    expect(await mine()).toEqual(new Map([[filed.id, true]]));
  });

  it("never writes a profile into the public record", async () => {
    const author = person();
    const proposal = await aProposal(author);
    const { id, handle: address } = await make(author, "Unrecorded Name");
    await showName(db, author, { amendmentId: proposal.id, profileId: id });
    const log = JSON.stringify(await readLog(db, 0, 1000));
    for (const secret of [id, address, "Unrecorded Name", author.actor.actorId, author.accountId])
      expect(log).not.toContain(secret);
  });

  it("deletes what a profile said, keeps its address from others, and goes with the account", async () => {
    const who = person();
    const proposal = await aProposal(who);
    const { id, handle: address } = await make(who, "Raphael Baldaya");
    await make(who, "Maria José");
    await showName(db, who, { amendmentId: proposal.id, profileId: id });
    await deleteProfile(db, who.accountId, id);
    expect(await loadPerson(db, placesConfig, address, "en")).toBeNull();
    expect((await namesOnProposal(db, proposal, "en")).author).toBeNull();
    const [row] = await db.select().from(profiles).where(eq(profiles.id, id));
    expect(row).toEqual({
      id,
      ownerTag: null,
      handle: retiredHandle(address),
      name: "",
      bio: "",
      hidden: true,
    });
    expect(
      await refused(
        createProfile(db, person().accountId, { handle: address, name: "Me", bio: "" }),
      ),
    ).toBe("handleTaken");
    // The proposal remembers that a name was used, so a second cannot follow it.
    const voice = await voiceOn(db, who.actor.actorId, proposal);
    expect(voice).toEqual({ takesPart: true, profileId: id, shown: false });
    const [kept] = await db.select().from(profileVoices).where(eq(profileVoices.profileId, id));
    expect(kept!.shown).toBe(false);

    await deleteProfilesOf(db, who.accountId);
    expect(await ownProfiles(db, placesConfig, who.accountId, "en")).toEqual([]);
  });

  it("takes a name off every page when the profile is taken off the site", async () => {
    const who = person();
    const proposal = await aProposal(who);
    const { id, handle: address } = await make(who);
    await showName(db, who, { amendmentId: proposal.id, profileId: id });
    await setHidden(db, address, true);
    expect((await namesOnProposal(db, proposal, "en")).author).toBeNull();
    expect((await loadPerson(db, placesConfig, address, "en"))!.hidden).toBe(true);
  });
});
