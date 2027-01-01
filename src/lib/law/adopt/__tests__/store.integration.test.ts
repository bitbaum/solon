/**
 * A draft made from a model, against a real database: it is an amendment of
 * the model act with one row that says where it is proposed. The place is in
 * what is hashed and signed and in the chain; lists of changes to the model's
 * own law do not show it; and the row is never changed.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { generateKeyPair, signMessage } from "@/lib/bitcoin/message";
import { db } from "@/lib/db/client";
import { lawAdoptions, lawAmendmentEvents } from "@/lib/db/amendments-schema";
import { legalActVersions, legalActs, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { provisionHash, type Change } from "@/lib/law/amend/changes";
import { amendmentMessage, revisionHash, verifyChain } from "@/lib/law/amend/hash";
import {
  fileAmendment,
  listAmendments,
  loadAmendment,
  readLog,
  recordSupport,
  reviseAmendment,
} from "@/lib/law/amend/store";
import { draftText, fileAdoption, listAdoptions, loadAdoption } from "../store";

// Place names are read in a reader's language; outside a request there is none to ask.
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

const RUN = process.env.INTEGRATION === "1";

const HARBOUR = [
  { path: "art_1", heading: "Art. 1", text: "This act governs the harbour." },
  { path: "art_2", heading: "Art. 2", text: "The council appoints the harbour master." },
];

/** One act of one authority with one version in force, as an importer would leave it. */
async function anAct(authority: string, provisions = HARBOUR) {
  const [source] = await db
    .insert(sources)
    .values({
      sourceKey: "test",
      retrievedAt: new Date(),
      contentSha256: "c".repeat(64),
      snapshotKey: "memory/test",
      importerVersion: "test",
      licenceSpdx: "CC0-1.0",
    })
    .returning();
  const [act] = await db
    .insert(legalActs)
    .values({ authority, kind: "statute", inForce: true, sourceId: source!.id })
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
  await db
    .insert(legalProvisions)
    .values(provisions.map((p, ord) => ({ versionId: version!.id, ...p, ord })));
  return { actId: act!.id, versionId: version!.id };
}

const reword = (): Change[] => [
  {
    op: "replace",
    path: "art_2",
    baseHash: provisionHash(HARBOUR[1]!),
    text: "The assembly appoints the harbour master.",
  },
];

const alice = { via: "account" as const, actorId: `alice-${randomUUID()}` };
const bob = { via: "account" as const, actorId: `bob-${randomUUID()}` };
// Any two authority keys of the configuration: the engine treats none of them specially.
const MODEL = "gl";
const TARGET = "ur";

describe.skipIf(!RUN)("a draft made from a model", () => {
  it("starts as the model's text unchanged, proposed for another authority", async () => {
    const { actId, versionId } = await anAct(MODEL);
    const id = randomUUID();
    const filed = await fileAdoption(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "The harbour act, adapted",
      rationale: "",
      changes: [],
    });
    expect(filed.revision).toBe(1);
    // The hash covers the place: the same words for another place are another hash.
    const content = {
      authority: MODEL,
      act: actId,
      baseVersion: versionId,
      lang: "en",
      title: "The harbour act, adapted",
      rationale: "",
      changes: [],
    };
    expect(filed.contentHash).toBe(
      revisionHash({ ...content, adoptedFor: { authority: TARGET, replaces: null } }),
    );
    expect(filed.contentHash).not.toBe(revisionHash(content));
    expect(filed.contentHash).not.toBe(
      revisionHash({ ...content, adoptedFor: { authority: "zg", replaces: null } }),
    );

    const view = await loadAdoption(db, id);
    expect(view?.adoptedFor).toEqual({ authority: TARGET, replaces: null });
    expect(view?.authority).toBe(MODEL);
    expect(view?.standing.state).toBe("current");
    expect(draftText(view!.amended).map((p) => p.text)).toEqual(HARBOUR.map((p) => p.text));

    // Its first event carries the place, and the chain holds.
    const [event] = await db
      .select()
      .from(lawAmendmentEvents)
      .where(eq(lawAmendmentEvents.amendmentId, id));
    expect(event?.type).toBe("filed");
    expect(event?.payload).toMatchObject({
      contentHash: filed.contentHash,
      adoptedFor: { authority: TARGET, replaces: null },
    });
    expect(verifyChain(await readLog(db, 0, 1000)).ok).toBe(true);
  });

  it("is not listed as a change to the model's own law, and is listed where it belongs", async () => {
    const { actId } = await anAct(MODEL);
    const draft = randomUUID();
    const change = randomUUID();
    await fileAdoption(db, {
      id: draft,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted",
      rationale: "",
      changes: reword(),
    });
    await fileAmendment(db, {
      id: change,
      actor: alice,
      actId,
      lang: "en",
      title: "Reword it at home",
      rationale: "",
      changes: reword(),
    });
    expect((await listAmendments(db, { actId })).map((a) => a.id)).toEqual([change]);
    expect(
      (await listAmendments(db, { authority: MODEL, limit: 200 })).map((a) => a.id),
    ).not.toContain(draft);
    // By ids (a person's own proposals) a draft is found, and says what it is.
    const both = await listAmendments(db, { ids: [draft, change] });
    expect(both.find((a) => a.id === draft)?.adoptedFor).toBe(TARGET);
    expect(both.find((a) => a.id === change)?.adoptedFor).toBeNull();

    const byModel = await listAdoptions(db, { modelActId: actId });
    expect(byModel.map((a) => [a.id, a.adoptedFor, a.changes])).toEqual([[draft, TARGET, 1]]);
    expect(
      (await listAdoptions(db, { forAuthority: TARGET, limit: 200 })).map((a) => a.id),
    ).toContain(draft);
    expect(
      (await listAdoptions(db, { forAuthority: "zg", limit: 200 })).map((a) => a.id),
    ).not.toContain(draft);
    // An ordinary amendment has no draft page.
    expect(await loadAdoption(db, change)).toBeNull();
  });

  it("keeps its place through revisions, and binds a signed support to it", async () => {
    const { actId, versionId } = await anAct(MODEL);
    const id = randomUUID();
    await fileAdoption(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted",
      rationale: "",
      changes: [],
    });
    const revised = await reviseAmendment(db, {
      amendmentId: id,
      actor: alice,
      lang: "en",
      title: "Adapted",
      rationale: "",
      changes: reword(),
    });
    expect(revised.revision).toBe(2);
    expect(revised.contentHash).toBe(
      revisionHash({
        authority: MODEL,
        act: actId,
        baseVersion: versionId,
        lang: "en",
        title: "Adapted",
        rationale: "",
        changes: reword(),
        adoptedFor: { authority: TARGET, replaces: null },
      }),
    );
    // Only its author revises it; anyone else makes a variant.
    await expect(
      reviseAmendment(db, {
        amendmentId: id,
        actor: bob,
        lang: "en",
        title: "Mine",
        rationale: "",
        changes: reword(),
      }),
    ).rejects.toMatchObject({ status: 403 });

    // A key signs the amendment, the revision and the hash that covers the place.
    const key = generateKeyPair();
    const sign = (contentHash: string) =>
      signMessage(
        amendmentMessage({
          act: "support",
          amendmentId: id,
          revision: 2,
          contentHash,
          address: key.address,
        }),
        key.privateKeyHex,
      );
    const elsewhere = revisionHash({
      authority: MODEL,
      act: actId,
      baseVersion: versionId,
      lang: "en",
      title: "Adapted",
      rationale: "",
      changes: reword(),
      adoptedFor: { authority: "zg", replaces: null },
    });
    await expect(
      recordSupport(db, {
        actor: { via: "key", address: key.address, signature: sign(elsewhere) },
        amendmentId: id,
        revision: 2,
        kind: "support",
      }),
    ).rejects.toMatchObject({ status: 401 });
    const count = await recordSupport(db, {
      actor: { via: "key", address: key.address, signature: sign(revised.contentHash) },
      amendmentId: id,
      revision: 2,
      kind: "support",
    });
    expect(count).toMatchObject({ total: 1, signed: 1 });
  });

  it("can be the start of someone else's variant, which keeps its lineage", async () => {
    const { actId } = await anAct(MODEL);
    const first = randomUUID();
    const filed = await fileAdoption(db, {
      id: first,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted",
      rationale: "",
      changes: reword(),
    });
    const variant = randomUUID();
    await fileAdoption(db, {
      id: variant,
      actor: bob,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted, differently",
      rationale: "",
      changes: [{ op: "repeal", path: "art_2", baseHash: provisionHash(HARBOUR[1]!) }],
      forkOf: filed.revisionId,
    });
    const view = await loadAdoption(db, variant);
    expect(view?.forkedFromRevisionId).toBe(filed.revisionId);
    expect(view?.adoptedFor.authority).toBe(TARGET);
    expect(draftText(view!.amended).map((p) => p.id)).toEqual(["art_1"]);
    expect((await listAdoptions(db, { modelActId: actId })).map((a) => a.id).sort()).toEqual(
      [first, variant].sort(),
    );
  });

  it("names an act it would replace only when that act is the place's own", async () => {
    const { actId } = await anAct(MODEL);
    const theirs = await anAct(TARGET);
    const other = await anAct("zg");
    const base = {
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted",
      rationale: "",
      changes: [],
    };
    await expect(
      fileAdoption(db, { ...base, id: randomUUID(), replacesActId: other.actId }),
    ).rejects.toMatchObject({ status: 400 });
    const id = randomUUID();
    await fileAdoption(db, { ...base, id, replacesActId: theirs.actId });
    expect((await loadAdoption(db, id))?.adoptedFor).toEqual({
      authority: TARGET,
      replaces: theirs.actId,
    });
  });

  it("refuses a place that is no authority, and the model's own", async () => {
    const { actId } = await anAct(MODEL);
    const base = { actor: alice, actId, lang: "en", title: "Adapted", rationale: "", changes: [] };
    await expect(
      fileAdoption(db, { ...base, id: randomUUID(), forAuthority: "no-such-authority" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      fileAdoption(db, { ...base, id: randomUUID(), forAuthority: MODEL }),
    ).rejects.toMatchObject({ status: 400 });
    // Nothing was written for either.
    expect(await listAdoptions(db, { modelActId: actId })).toEqual([]);
  });

  it("leaves an ordinary amendment as it was: it must change something, and its hash names no place", async () => {
    const { actId, versionId } = await anAct(MODEL);
    await expect(
      fileAmendment(db, {
        id: randomUUID(),
        actor: alice,
        actId,
        lang: "en",
        title: "Nothing",
        rationale: "",
        changes: [],
      }),
    ).rejects.toMatchObject({ status: 400 });
    const id = randomUUID();
    const filed = await fileAmendment(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      title: "Reword",
      rationale: "",
      changes: reword(),
    });
    expect(filed.contentHash).toBe(
      revisionHash({
        authority: MODEL,
        act: actId,
        baseVersion: versionId,
        lang: "en",
        title: "Reword",
        rationale: "",
        changes: reword(),
      }),
    );
    expect((await loadAmendment(db, id))?.adoptedFor).toBeNull();
  });

  it("is never changed or removed: the database refuses", async () => {
    const { actId } = await anAct(MODEL);
    const id = randomUUID();
    await fileAdoption(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: TARGET,
      title: "Adapted",
      rationale: "",
      changes: [],
    });
    await expect(
      db.update(lawAdoptions).set({ forAuthority: "zg" }).where(eq(lawAdoptions.amendmentId, id)),
    ).rejects.toThrow();
    await expect(
      db.execute(sql`DELETE FROM law_adoptions WHERE amendment_id = ${id}`),
    ).rejects.toThrow();
    // One row per amendment: a second place for the same draft is refused by the key.
    await expect(
      db.insert(lawAdoptions).values({ amendmentId: id, forAuthority: "zg" }),
    ).rejects.toThrow();
  });
});
