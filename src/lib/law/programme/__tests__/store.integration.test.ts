/**
 * A reform programme against a real database: one table of immutable
 * revisions, items pinned to amendment revisions, support as one written as
 * the items' own support rows, its count derived, its acts in the same chain.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { generateKeyPair, signMessage } from "@/lib/bitcoin/message";
import { db } from "@/lib/db/client";
import {
  lawAmendmentEvents,
  lawAmendmentSupports,
  lawProgrammeRevisions,
} from "@/lib/db/amendments-schema";
import { legalActVersions, legalActs, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { provisionHash } from "@/lib/law/amend/changes";
import { amendmentMessage, verifyChain } from "@/lib/law/amend/hash";
import { fileAmendment, readLog, recordSupport, reviseAmendment } from "@/lib/law/amend/store";
import { programmeHash, programmeMessage } from "../hash";
import {
  addItem,
  fileProgramme,
  listProgrammes,
  loadProgramme,
  programmesHolding,
  reviseProgramme,
  standingOf,
  supportProgramme,
} from "../store";

const RUN = process.env.INTEGRATION === "1";

const HARBOUR = [
  { path: "art_1", heading: "Art. 1", text: "This act governs the harbour." },
  { path: "art_2", heading: "Art. 2", text: "The council appoints the harbour master." },
];

async function anAct(authority: string) {
  const [source] = await db
    .insert(sources)
    .values({
      sourceKey: "test",
      retrievedAt: new Date(),
      contentSha256: "e".repeat(64),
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
    .values(HARBOUR.map((p, ord) => ({ versionId: version!.id, ...p, ord })));
  return act!.id;
}

// Any two authority keys of the configuration: the engine treats none of them specially.
const PLACE = "ur";
const ELSEWHERE = "gl";
const someone = (name: string) => ({ via: "account" as const, actorId: `${name}-${randomUUID()}` });

/** A change to the place's own act, and a draft for the place made from another place's act. */
async function twoDrafts(author = someone("alice")) {
  const own = randomUUID();
  const adapted = randomUUID();
  await fileAmendment(db, {
    id: own,
    actor: author,
    actId: await anAct(PLACE),
    lang: "en",
    title: "The assembly appoints",
    rationale: "",
    changes: [
      {
        op: "replace",
        path: "art_2",
        baseHash: provisionHash(HARBOUR[1]!),
        text: "The assembly appoints the harbour master.",
      },
    ],
  });
  await fileAmendment(db, {
    id: adapted,
    actor: author,
    actId: await anAct(ELSEWHERE),
    lang: "en",
    title: "Their harbour act, here",
    rationale: "",
    changes: [],
    adoptFor: { authority: PLACE },
  });
  return { own, adapted, author };
}

describe.skipIf(!RUN)("a reform programme", () => {
  it("is filed empty, takes drafts one at a time, and every step is a new immutable revision", async () => {
    const { own, adapted, author } = await twoDrafts();
    const id = randomUUID();
    const filed = await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "A harbour that works",
      aim: "Make the harbour  a place ships want to call at.",
      items: [],
    });
    expect(filed.revision).toBe(1);
    expect(filed.contentHash).toBe(
      programmeHash({
        authority: PLACE,
        title: "A harbour that works",
        aim: "Make the harbour a place ships want to call at.",
        items: [],
      }),
    );
    const second = await addItem(db, { programmeId: id, actor: author, amendment: own });
    const third = await addItem(db, {
      programmeId: id,
      actor: author,
      amendment: adapted,
      note: "The rest of the rules",
    });
    expect([second.revision, third.revision]).toEqual([2, 3]);

    const view = await loadProgramme(db, id);
    expect(view?.revisions.map((r) => r.items.length)).toEqual([0, 1, 2]);
    expect(view?.latest.items.map((i) => [i.amendment, i.revision, i.note])).toEqual([
      [own, 1, undefined],
      [adapted, 1, "The rest of the rules"],
    ]);
    // Each item carries the hash of the revision it names.
    expect(view?.latest.items.every((i) => /^[0-9a-f]{64}$/.test(i.contentHash))).toBe(true);
    expect(view?.authority).toBe(PLACE);

    // The filings are events of the one chain, and the chain holds.
    const events = await db
      .select()
      .from(lawAmendmentEvents)
      .where(eq(lawAmendmentEvents.amendmentId, id));
    expect(events.map((e) => e.type)).toEqual([
      "programme_filed",
      "programme_revised",
      "programme_revised",
    ]);
    expect(events[0]?.payload).toMatchObject({ contentHash: filed.contentHash, authority: PLACE });
    expect(verifyChain(await readLog(db, 0, 1000)).ok).toBe(true);

    expect((await listProgrammes(db, { authority: PLACE })).some((p) => p.id === id)).toBe(true);
    expect((await listProgrammes(db, { ids: [id] }))[0]).toMatchObject({ items: 2, revision: 3 });
    expect(await programmesHolding(db, own)).toMatchObject([{ id, title: "A harbour that works" }]);
  });

  it("refuses a draft for another place, a draft twice, another person's revision and no change", async () => {
    const { own, author } = await twoDrafts();
    const foreign = randomUUID();
    await fileAmendment(db, {
      id: foreign,
      actor: author,
      actId: await anAct(ELSEWHERE),
      lang: "en",
      title: "A change over there",
      rationale: "",
      changes: [{ op: "repeal", path: "art_1", baseHash: provisionHash(HARBOUR[0]!) }],
    });
    const base = { actor: author, authority: PLACE, title: "T", aim: "An aim." };
    await expect(
      fileProgramme(db, { ...base, id: randomUUID(), items: [{ amendment: foreign }] }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      fileProgramme(db, {
        ...base,
        id: randomUUID(),
        items: [{ amendment: own }, { amendment: own }],
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      fileProgramme(db, { ...base, id: randomUUID(), items: [{ amendment: randomUUID() }] }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      fileProgramme(db, { ...base, id: randomUUID(), authority: "no-such-place", items: [] }),
    ).rejects.toMatchObject({ status: 400 });

    const id = randomUUID();
    await fileProgramme(db, { ...base, id, items: [{ amendment: own }] });
    await expect(
      reviseProgramme(db, { programmeId: id, actor: someone("mallory"), aim: "Mine now." }),
    ).rejects.toMatchObject({ status: 403 });
    await expect(reviseProgramme(db, { programmeId: id, actor: author })).rejects.toMatchObject({
      status: 409,
    });
    await expect(fileProgramme(db, { ...base, id, items: [] })).rejects.toMatchObject({
      status: 409,
    });
  });

  it("keeps the revision an item names until the author takes the newer one", async () => {
    const { own, author } = await twoDrafts();
    const id = randomUUID();
    await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "T",
      aim: "An aim.",
      items: [{ amendment: own }],
    });
    await reviseAmendment(db, {
      amendmentId: own,
      actor: author,
      lang: "en",
      title: "The assembly appoints, in public",
      rationale: "",
      changes: [
        {
          op: "replace",
          path: "art_2",
          baseHash: provisionHash(HARBOUR[1]!),
          text: "The assembly appoints the harbour master in a public sitting.",
        },
      ],
    });
    expect((await loadProgramme(db, id))?.latest.items[0]?.revision).toBe(1);
    await addItem(db, { programmeId: id, actor: author, amendment: own });
    const after = await loadProgramme(db, id);
    expect(after?.latest.items[0]?.revision).toBe(2);
    expect(after?.latest.revision).toBe(2);
  });

  it("supports as one: a row on each item, one declaration, and a count read from the rows", async () => {
    const { own, adapted, author } = await twoDrafts();
    const id = randomUUID();
    await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "T",
      aim: "An aim.",
      items: [{ amendment: own }, { amendment: adapted }],
    });
    const bob = someone("bob");
    const carol = someone("carol");
    // Carol supports one draft by itself: that is the draft's own count, not the programme's.
    await recordSupport(db, { actor: carol, amendmentId: own, revision: 1, kind: "support" });
    let view = await loadProgramme(db, id);
    expect(view?.support.all.total).toBe(0);
    expect(view?.support.items.get(own)?.total).toBe(1);

    const count = await supportProgramme(db, {
      actor: bob,
      programmeId: id,
      revision: 1,
      kind: "support",
    });
    expect(count).toEqual({ total: 1, signed: 0, account: 1 });
    view = await loadProgramme(db, id);
    expect(view?.support.items.get(own)?.total).toBe(2);
    expect(view?.support.items.get(adapted)?.total).toBe(1);

    // Bob's name differs on each draft and on the programme; the declaration is what links them.
    const [declaration] = (
      await db.select().from(lawAmendmentEvents).where(eq(lawAmendmentEvents.amendmentId, id))
    ).filter((e) => e.type === "programme_supported");
    const payload = declaration?.payload as {
      supporter: string;
      items: { amendment: string; supporter: string }[];
    };
    const names = [payload.supporter, ...payload.items.map((i) => i.supporter)];
    expect(new Set(names).size).toBe(3);
    expect(names.every((n) => n.startsWith("anon:"))).toBe(true);
    expect(payload.items.map((i) => i.amendment)).toEqual([own, adapted]);

    // Saying it twice is refused; nothing is written.
    await expect(
      supportProgramme(db, { actor: bob, programmeId: id, revision: 1, kind: "support" }),
    ).rejects.toMatchObject({ status: 409 });

    // Withdrawing from one draft takes Bob out of "all of it", with nothing rewritten.
    await recordSupport(db, { actor: bob, amendmentId: adapted, revision: 1, kind: "withdraw" });
    expect((await loadProgramme(db, id))?.support.all.total).toBe(0);
    expect(await standingOf(db, id, 1, view!.latest.items, bob)).toMatchObject({ declared: true });
    expect((await standingOf(db, id, 1, view!.latest.items, bob)).supported).toEqual(
      new Set([own]),
    );
    // Supporting it again counts Bob again.
    await recordSupport(db, { actor: bob, amendmentId: adapted, revision: 1, kind: "support" });
    expect((await loadProgramme(db, id))?.support.all.total).toBe(1);

    // Carol, who supports one draft already, says "all of it": one new row, one declaration.
    const before = await db.select({ n: sql<number>`count(*)::int` }).from(lawAmendmentSupports);
    await supportProgramme(db, { actor: carol, programmeId: id, revision: 1, kind: "support" });
    const after = await db.select({ n: sql<number>`count(*)::int` }).from(lawAmendmentSupports);
    expect(after[0]!.n - before[0]!.n).toBe(1);
    expect((await loadProgramme(db, id))?.support.all.total).toBe(2);

    // Withdrawing as one withdraws from every draft.
    await supportProgramme(db, { actor: carol, programmeId: id, revision: 1, kind: "withdraw" });
    view = await loadProgramme(db, id);
    expect(view?.support.all.total).toBe(1);
    expect(view?.support.items.get(own)?.total).toBe(1);
    await expect(
      supportProgramme(db, { actor: carol, programmeId: id, revision: 1, kind: "withdraw" }),
    ).rejects.toMatchObject({ status: 409 });
    expect(verifyChain(await readLog(db, 0, 5000)).ok).toBe(true);
  });

  it("does not carry support to a later revision of the programme", async () => {
    const { own, adapted, author } = await twoDrafts();
    const id = randomUUID();
    await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "T",
      aim: "An aim.",
      items: [{ amendment: own }],
    });
    const bob = someone("bob");
    await supportProgramme(db, { actor: bob, programmeId: id, revision: 1, kind: "support" });
    await addItem(db, { programmeId: id, actor: author, amendment: adapted });
    const view = await loadProgramme(db, id);
    // Bob saw one draft. The programme now holds two; he is not counted for what he did not see.
    expect(view?.latest.revision).toBe(2);
    expect(view?.support.all.total).toBe(0);
    expect(view?.support.items.get(own)?.total).toBe(1);
  });

  it("binds a key to the programme and to each draft's exact words", async () => {
    const { own, adapted, author } = await twoDrafts();
    const id = randomUUID();
    const filed = await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "T",
      aim: "An aim.",
      items: [{ amendment: own }, { amendment: adapted }],
    });
    const items = (await loadProgramme(db, id))!.latest.items;
    const key = generateKeyPair();
    const whole = (contentHash: string) =>
      signMessage(
        programmeMessage({
          act: "support",
          programmeId: id,
          revision: 1,
          contentHash,
          address: key.address,
        }),
        key.privateKeyHex,
      );
    const each = (hashOf: (amendment: string) => string) =>
      Object.fromEntries(
        items.map((item) => [
          item.amendment,
          signMessage(
            amendmentMessage({
              act: "support",
              amendmentId: item.amendment,
              revision: item.revision,
              contentHash: hashOf(item.amendment),
              address: key.address,
            }),
            key.privateKeyHex,
          ),
        ]),
      );
    const real = (amendment: string) => items.find((i) => i.amendment === amendment)!.contentHash;
    const actor = (signature: string) => ({ via: "key" as const, address: key.address, signature });
    const act = { programmeId: id, revision: 1, kind: "support" as const };

    // A signature over other programme content, over another draft's words, or none for a draft.
    await expect(
      supportProgramme(db, {
        ...act,
        actor: actor(whole("f".repeat(64))),
        itemSignatures: each(real),
      }),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      supportProgramme(db, {
        ...act,
        actor: actor(whole(filed.contentHash)),
        itemSignatures: each((a) => (a === own ? "f".repeat(64) : real(a))),
      }),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      supportProgramme(db, { ...act, actor: actor(whole(filed.contentHash)) }),
    ).rejects.toMatchObject({ status: 400 });
    // Nothing was written by the refusals.
    expect((await loadProgramme(db, id))?.support.items.get(adapted)?.total).toBe(0);

    const count = await supportProgramme(db, {
      ...act,
      actor: actor(whole(filed.contentHash)),
      itemSignatures: each(real),
    });
    expect(count).toEqual({ total: 1, signed: 1, account: 0 });
    // Each row carries the signature over that draft's own message: recountable as any support is.
    const rows = await db
      .select()
      .from(lawAmendmentSupports)
      .where(eq(lawAmendmentSupports.supporter, `btc:${key.address}`));
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.proof === "BIP137" && r.signature)).toBe(true);
  });

  it("makes a variant that keeps its lineage, and is never changed or deleted", async () => {
    const { own, author } = await twoDrafts();
    const id = randomUUID();
    const filed = await fileProgramme(db, {
      id,
      actor: author,
      authority: PLACE,
      title: "T",
      aim: "An aim.",
      items: [{ amendment: own }],
    });
    const variant = randomUUID();
    const dave = someone("dave");
    await fileProgramme(db, {
      id: variant,
      actor: dave,
      authority: PLACE,
      title: "T, another way",
      aim: "An aim.",
      items: [{ amendment: own }],
      forkOf: filed.revisionId,
    });
    const view = await loadProgramme(db, variant);
    expect(view?.forkedFrom).toMatchObject({ programmeId: id, revision: 1, title: "T" });
    await reviseProgramme(db, { programmeId: variant, actor: dave, aim: "Another aim." });
    const [event] = await db
      .select()
      .from(lawAmendmentEvents)
      .where(eq(lawAmendmentEvents.amendmentId, variant));
    expect(event?.type).toBe("programme_forked");
    expect(event?.payload).toMatchObject({ forkOf: filed.revisionId });
    await expect(
      fileProgramme(db, {
        id: randomUUID(),
        actor: dave,
        authority: PLACE,
        title: "T",
        aim: "An aim.",
        items: [],
        forkOf: randomUUID(),
      }),
    ).rejects.toMatchObject({ status: 404 });

    await expect(
      db
        .update(lawProgrammeRevisions)
        .set({ aim: "Rewritten." })
        .where(eq(lawProgrammeRevisions.programmeId, id)),
    ).rejects.toThrow();
    await expect(
      db.delete(lawProgrammeRevisions).where(eq(lawProgrammeRevisions.programmeId, id)),
    ).rejects.toThrow();
  });
});
