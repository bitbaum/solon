/**
 * Model texts against a real database: they enter the law tables as acts of
 * an authority that publishes model texts, a draft made from a template
 * resolves a choice by an ordinary replace, and a law from nothing is a draft
 * made from the empty act with only insertions.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import type { ModelText } from "@/lib/config/law/models";
import { db } from "@/lib/db/client";
import { legalActVersions, legalActs } from "@/lib/db/law-schema";
import { draftText, fileAdoption, loadAdoption } from "@/lib/law/adopt/store";
import { provisionHash } from "@/lib/law/amend/changes";
import { provisionsInForce, reviseAmendment } from "@/lib/law/amend/store";
import type { SnapshotStore } from "@/lib/places/importer/snapshots";
import { findChoices, resolveChoice } from "../choices";
import { modelActs, modelTextOf, syncModelTexts } from "../sync";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

const RUN = process.env.INTEGRATION === "1";
const kept = new Map<string, Uint8Array>();
const snapshots: SnapshotStore = {
  put: async (sha, bytes) => (kept.set(sha, bytes), `memory/${sha}`),
  get: async (key) => kept.get(key.replace("memory/", ""))!,
};

const words = { en: "x" };
const aText = (over: Partial<ModelText>): ModelText => ({
  ref: `test-${randomUUID()}`,
  authority: "models",
  kind: "statute",
  lang: "en",
  title: "A test template",
  summary: words,
  author: words,
  funding: words,
  review: words,
  written: "2026-01-01",
  licenceSpdx: "CC0-1.0",
  provisions: [
    { path: "art_1", heading: "Art. 1", text: "The permit lasts [[Months: 12 | 24]] months." },
    { path: "art_2", heading: "Art. 2", text: "It is granted by [[Who grants it]]." },
  ],
  ...over,
});

const alice = { via: "account" as const, actorId: `alice-${randomUUID()}` };
// Any authority key of the configuration that is a place.
const PLACE = "ur";

describe.skipIf(!RUN)("model texts", () => {
  it("are written once as acts in force nowhere, and a second run writes nothing", async () => {
    const template = aText({});
    const blank = aText({ title: "An empty test act", provisions: [] });
    const first = await syncModelTexts(db, [template, blank], { snapshots });
    expect(first).toEqual({ stored: [template.ref, blank.ref], unchanged: 0, problems: [] });

    const acts = await modelActs(db, [template, blank]);
    expect(acts.map((a) => a.text.ref)).toEqual([template.ref, blank.ref]);
    const [act] = await db.select().from(legalActs).where(eq(legalActs.id, acts[0]!.actId));
    expect(act).toMatchObject({ authority: "models", inForce: false, statusStated: true });
    expect(await provisionsInForce(db, acts[0]!.actId, "en")).toEqual(
      template.provisions.map(({ path, heading, text }) => ({ path, heading, text })),
    );
    expect(await provisionsInForce(db, acts[1]!.actId, "en")).toEqual([]);

    const versions = () =>
      db.select().from(legalActVersions).where(eq(legalActVersions.actId, acts[0]!.actId));
    const before = (await versions()).length;
    expect(await syncModelTexts(db, [template, blank], { snapshots })).toEqual({
      stored: [],
      unchanged: 2,
      problems: [],
    });
    expect((await versions()).length).toBe(before);
  });

  it("store changed words as a new version from the day they name", async () => {
    const template = aText({});
    await syncModelTexts(db, [template], { snapshots });
    const changed = {
      ...template,
      written: "2026-06-01",
      provisions: [{ path: "art_1", heading: "Art. 1", text: "Rewritten." }],
    };
    expect((await syncModelTexts(db, [changed], { snapshots })).stored).toEqual([template.ref]);
    const [{ actId }] = (await modelActs(db, [changed])) as [{ actId: string }];
    expect(await provisionsInForce(db, actId, "en")).toEqual(changed.provisions);
    const open = await db
      .select()
      .from(legalActVersions)
      .where(and(eq(legalActVersions.actId, actId), isNull(legalActVersions.inForceTo)));
    expect(open).toHaveLength(1);
  });

  it("refuse a text for an authority that publishes law, or under a licence outside the policy", async () => {
    const report = await syncModelTexts(
      db,
      [aText({ authority: PLACE }), aText({ licenceSpdx: "LicenseRef-somebody-elses" })],
      { snapshots },
    );
    expect(report.stored).toEqual([]);
    expect(report.problems).toHaveLength(2);
  });

  it("a draft from a template resolves a choice by an ordinary replace, and the count falls", async () => {
    const template = aText({});
    await syncModelTexts(db, [template], { snapshots });
    const [{ actId }] = (await modelActs(db, [template])) as [{ actId: string }];
    expect((await modelTextOf(db, actId))?.ref ?? null).toBeNull();

    const id = randomUUID();
    await fileAdoption(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: PLACE,
      title: "Trial permits, here",
      rationale: "",
      changes: [],
    });
    const fresh = await loadAdoption(db, id);
    expect(findChoices(draftText(fresh!.amended))).toHaveLength(2);

    const first = template.provisions[0]!;
    await reviseAmendment(db, {
      amendmentId: id,
      actor: alice,
      lang: "en",
      title: "Trial permits, here",
      rationale: "",
      changes: [
        {
          op: "replace",
          path: first.path,
          baseHash: provisionHash(first),
          text: resolveChoice(first.text, { label: "Months" }, "24")!,
        },
      ],
    });
    const resolved = await loadAdoption(db, id);
    const open = findChoices(draftText(resolved!.amended));
    expect(open.map((c) => c.label)).toEqual(["Who grants it"]);
    expect(draftText(resolved!.amended)[0]?.text).toBe("The permit lasts 24 months.");
  });

  it("a law from nothing is a draft made from the empty act with only insertions", async () => {
    const blank = aText({ title: "An empty test act", provisions: [] });
    await syncModelTexts(db, [blank], { snapshots });
    const [{ actId }] = (await modelActs(db, [blank])) as [{ actId: string }];
    const id = randomUUID();
    await fileAdoption(db, {
      id,
      actor: alice,
      actId,
      lang: "en",
      forAuthority: PLACE,
      title: "A law on open ledgers",
      rationale: "",
      changes: [
        { op: "insert", after: null, heading: "Art. 1", text: "Every ledger is public." },
        { op: "insert", after: null, heading: "Art. 2", text: "This act binds the council." },
      ],
    });
    const draft = await loadAdoption(db, id);
    expect(draft?.amended.map((p) => [p.status, p.heading])).toEqual([
      ["inserted", "Art. 1"],
      ["inserted", "Art. 2"],
    ]);
    expect(draft?.standing.state).toBe("current");
    expect(draft?.adoptedFor.authority).toBe(PLACE);
  });

  it("a draft is never proposed for an authority that publishes model texts", async () => {
    const blank = aText({ provisions: [] });
    await syncModelTexts(db, [blank], { snapshots });
    const [{ actId }] = (await modelActs(db, [blank])) as [{ actId: string }];
    const [other] = await db
      .select({ id: legalActs.id })
      .from(legalActs)
      .where(eq(legalActs.authority, PLACE))
      .limit(1);
    await expect(
      fileAdoption(db, {
        id: randomUUID(),
        actor: alice,
        actId: other?.id ?? actId,
        lang: "en",
        forAuthority: "models",
        title: "T",
        rationale: "",
        changes: [],
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
