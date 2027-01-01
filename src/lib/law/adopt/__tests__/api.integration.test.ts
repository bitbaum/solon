/**
 * The API for drafts made from a model, through its route handlers: a signed
 * filing with no changes yet, the read with its place, the lists by model and
 * by place, support, and the amendment list that leaves drafts out.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { generateKeyPair, signMessage } from "@/lib/bitcoin/message";
import { db } from "@/lib/db/client";
import { legalActVersions, legalActs, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { amendmentMessage, revisionHash } from "@/lib/law/amend/hash";
import { GET as amendments } from "../../../../app/api/v1/law/amendments/route";
import { GET as list, POST as file } from "../../../../app/api/v1/law/adoptions/route";
import { GET as one } from "../../../../app/api/v1/law/adoptions/[id]/route";
import { POST as revise } from "../../../../app/api/v1/law/adoptions/[id]/revisions/route";
import { POST as support } from "../../../../app/api/v1/law/adoptions/[id]/support/route";

// Place names are read in a reader's language; outside a request there is none to ask.
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

const RUN = process.env.INTEGRATION === "1";
const ORIGIN = "http://localhost:3000";
const MODEL = "gl";
const TARGET = "ur";

const post = (path: string, body: unknown) =>
  new Request(`${ORIGIN}/api/v1/law/adoptions${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

async function anAct() {
  const [source] = await db
    .insert(sources)
    .values({
      sourceKey: "test",
      retrievedAt: new Date(),
      contentSha256: "d".repeat(64),
      snapshotKey: "memory/test",
      importerVersion: "test",
      licenceSpdx: "CC0-1.0",
    })
    .returning();
  const [act] = await db
    .insert(legalActs)
    .values({ authority: MODEL, kind: "statute", inForce: true, sourceId: source!.id })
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
      { versionId: version!.id, path: "art_1", heading: "Art. 1", text: "One rule.", ord: 0 },
    ]);
  return { actId: act!.id, versionId: version!.id };
}

describe.skipIf(!RUN)("the API for drafts made from a model", () => {
  it("files a signed draft with no change yet, reads it, lists it and takes support", async () => {
    const { actId, versionId } = await anAct();
    const key = generateKeyPair();
    const id = randomUUID();
    const contentHash = revisionHash({
      authority: MODEL,
      act: actId,
      baseVersion: versionId,
      lang: "en",
      title: "One rule, adapted",
      rationale: "",
      changes: [],
      adoptedFor: { authority: TARGET, replaces: null },
    });
    const signed = (act: "file" | "support", revision: number) =>
      signMessage(
        amendmentMessage({ act, amendmentId: id, revision, contentHash, address: key.address }),
        key.privateKeyHex,
      );
    const body = {
      id,
      act: actId,
      lang: "en",
      for: TARGET,
      title: "One rule, adapted",
      address: key.address,
      signature: signed("file", 1),
    };

    // The signature names the place through the hash: the same filing for another place fails.
    const wrong = await file(post("", { ...body, id: randomUUID(), for: "zg" }));
    expect(wrong.status).toBe(401);
    const unknown = await file(post("", { ...body, for: "no-such-authority" }));
    expect(unknown.status).toBe(400);

    const filed = await file(post("", body));
    expect(filed.status).toBe(201);
    expect(await filed.json()).toMatchObject({ id, revision: 1, contentHash });

    const read = await one(new Request(`${ORIGIN}/api/v1/law/adoptions/${id}`), ctx(id));
    const { adoption } = (await read.json()) as {
      adoption: { adoptedFor: unknown; misfits: { checked: boolean } };
    };
    expect(adoption.adoptedFor).toEqual({ authority: TARGET, replaces: null });
    expect(typeof adoption.misfits.checked).toBe("boolean");

    const byModel = await list(new Request(`${ORIGIN}/api/v1/law/adoptions?model=${actId}`));
    expect(((await byModel.json()) as { adoptions: { id: string }[] }).adoptions).toHaveLength(1);
    const byPlace = await list(
      new Request(`${ORIGIN}/api/v1/law/adoptions?for=${TARGET}&limit=200`),
    );
    expect(
      ((await byPlace.json()) as { adoptions: { id: string }[] }).adoptions.map((a) => a.id),
    ).toContain(id);
    expect((await list(new Request(`${ORIGIN}/api/v1/law/adoptions?for=nowhere`))).status).toBe(
      400,
    );
    // The model act's own proposed changes do not include the draft.
    const changes = await amendments(new Request(`${ORIGIN}/api/v1/law/amendments?act=${actId}`));
    expect(((await changes.json()) as { amendments: unknown[] }).amendments).toEqual([]);

    const supported = await support(
      post(`/${id}/support`, {
        revision: 1,
        address: key.address,
        signature: signed("support", 1),
      }),
      ctx(id),
    );
    expect(supported.status).toBe(200);
    expect(await supported.json()).toMatchObject({ support: { total: 1, signed: 1 } });
  });

  it("answers 404 for an amendment that is no draft, on every route of a draft", async () => {
    const missing = randomUUID();
    expect((await one(new Request(`${ORIGIN}/x`), ctx(missing))).status).toBe(404);
    const key = generateKeyPair();
    const sig = signMessage("x", key.privateKeyHex);
    expect(
      (
        await support(
          post(`/${missing}/support`, { revision: 1, address: key.address, signature: sig }),
          ctx(missing),
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await revise(
          post(`/${missing}/revisions`, {
            lang: "en",
            title: "x",
            changes: [],
            address: key.address,
            signature: sig,
          }),
          ctx(missing),
        )
      ).status,
    ).toBe(404);
  });
});
