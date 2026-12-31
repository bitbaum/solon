/**
 * The programme API through its route handlers, as a client would call it:
 * a signed filing, a draft added, support as one with a signature per draft,
 * the public reads, the checks, and the answers for what is refused.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { generateKeyPair, signMessage } from "@/lib/bitcoin/message";
import { db } from "@/lib/db/client";
import { legalActVersions, legalActs, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { provisionHash } from "@/lib/law/amend/changes";
import { amendmentMessage } from "@/lib/law/amend/hash";
import { fileAmendment, loadAmendment } from "@/lib/law/amend/store";
import { GET as list, POST as file } from "../../../../app/api/v1/law/programmes/route";
import { GET as one } from "../../../../app/api/v1/law/programmes/[id]/route";
import { GET as checks } from "../../../../app/api/v1/law/programmes/[id]/checks/route";
import { POST as add } from "../../../../app/api/v1/law/programmes/[id]/items/route";
import { POST as support } from "../../../../app/api/v1/law/programmes/[id]/support/route";
import { programmeHash, programmeMessage } from "../hash";

// Place names are read in a reader's language; outside a request there is none to ask.
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

const RUN = process.env.INTEGRATION === "1";
const ORIGIN = "http://localhost:3000";
// Any authority key of the configuration: the engine treats none of them specially.
const PLACE = "ur";

const post = (path: string, body: unknown) =>
  new Request(`${ORIGIN}/api/v1/law/programmes${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const at = (id: string) => ({ params: Promise.resolve({ id }) });

async function aDraft() {
  const [source] = await db
    .insert(sources)
    .values({
      sourceKey: "test",
      retrievedAt: new Date(),
      contentSha256: "f".repeat(64),
      snapshotKey: "memory/test",
      importerVersion: "test",
      licenceSpdx: "CC0-1.0",
    })
    .returning();
  const [act] = await db
    .insert(legalActs)
    .values({ authority: PLACE, kind: "statute", inForce: true, sourceId: source!.id })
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
    .values([
      { versionId: version!.id, path: "art_1", heading: "Art. 1", text: "Dogs are taxed.", ord: 0 },
    ]);
  const id = randomUUID();
  await fileAmendment(db, {
    id,
    actor: { via: "account", actorId: `author-${randomUUID()}` },
    actId: act!.id,
    lang: "en",
    title: "Untax dogs",
    rationale: "",
    changes: [
      {
        op: "replace",
        path: "art_1",
        baseHash: provisionHash({ text: "Dogs are taxed." }),
        text: "No dog is taxed (Art. 9).",
      },
    ],
  });
  return { id, contentHash: (await loadAmendment(db, id))!.revisions[0]!.contentHash };
}

describe.skipIf(!RUN)("the programme API", () => {
  it("files, adds a draft and supports as one with signatures, and anyone can read it", async () => {
    const draft = await aDraft();
    const keys = generateKeyPair();
    const id = randomUUID();
    const words = { authority: PLACE, title: "Fewer taxes on animals", aim: "Stop taxing pets." };
    const sign = (act: "file" | "support", revision: number, contentHash: string) =>
      signMessage(
        programmeMessage({ act, programmeId: id, revision, contentHash, address: keys.address }),
        keys.privateKeyHex,
      );

    const empty = programmeHash({ ...words, items: [] });
    const filed = await file(
      post("", { id, ...words, address: keys.address, signature: sign("file", 1, empty) }),
    );
    expect(filed.status).toBe(201);
    expect((await filed.json()).contentHash).toBe(empty);

    const item = { amendment: draft.id, revision: 1, contentHash: draft.contentHash };
    const withOne = programmeHash({ ...words, items: [item] });
    const added = await add(
      post(`/${id}/items`, {
        amendment: draft.id,
        address: keys.address,
        signature: sign("file", 2, withOne),
      }),
      at(id),
    );
    expect(added.status).toBe(201);
    expect(await added.json()).toMatchObject({ revision: 2, contentHash: withOne });

    // Without the draft's own signature the support of a key is refused: every row must be recountable.
    const bare = await support(
      post(`/${id}/support`, {
        revision: 2,
        address: keys.address,
        signature: sign("support", 2, withOne),
      }),
      at(id),
    );
    expect(bare.status).toBe(400);

    const supported = await support(
      post(`/${id}/support`, {
        revision: 2,
        address: keys.address,
        signature: sign("support", 2, withOne),
        itemSignatures: {
          [draft.id]: signMessage(
            amendmentMessage({
              act: "support",
              amendmentId: draft.id,
              revision: 1,
              contentHash: draft.contentHash,
              address: keys.address,
            }),
            keys.privateKeyHex,
          ),
        },
      }),
      at(id),
    );
    expect(supported.status).toBe(200);
    expect(await supported.json()).toEqual({ support: { total: 1, signed: 1, account: 0 } });

    const read = await (await one(new Request(`${ORIGIN}/x`), at(id))).json();
    expect(read.programme.latest).toMatchObject({ revision: 2, items: [item] });
    expect(read.programme.support.all.total).toBe(1);
    expect(read.programme.support.items[draft.id]).toEqual({ total: 1, signed: 1, account: 0 });

    const listed = await (
      await list(new Request(`${ORIGIN}/api/v1/law/programmes?authority=${PLACE}&limit=200`))
    ).json();
    expect(listed.programmes.some((p: { id: string }) => p.id === id)).toBe(true);

    const checked = await (await checks(new Request(`${ORIGIN}/x`), at(id))).json();
    const byKey = Object.fromEntries(
      (checked.checks as { key: string; outcome: string }[]).map((c) => [c.key, c.outcome]),
    );
    // The draft's words name an article the act does not have; nothing is recorded for this place.
    expect(byKey).toEqual({
      references: "open",
      bodies: "not_checked",
      outside: "not_checked",
      capacity: "passed",
    });
  });

  it("answers a bad body, an unknown authority, a wrong signature and a missing programme", async () => {
    expect((await file(post("", { id: "x" }))).status).toBe(400);
    expect(
      (await list(new Request(`${ORIGIN}/api/v1/law/programmes?authority=nowhere-at-all`))).status,
    ).toBe(400);
    const keys = generateKeyPair();
    const id = randomUUID();
    const refused = await file(
      post("", {
        id,
        authority: PLACE,
        title: "T",
        aim: "A",
        address: keys.address,
        signature: signMessage("something else", keys.privateKeyHex),
      }),
    );
    expect(refused.status).toBe(401);
    expect((await one(new Request(`${ORIGIN}/x`), at(randomUUID()))).status).toBe(404);
    expect((await checks(new Request(`${ORIGIN}/x`), at(randomUUID()))).status).toBe(404);
  });
});
