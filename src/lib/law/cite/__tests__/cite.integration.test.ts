/**
 * The cite against a real database (INTEGRATION=1): an act held by its LR number, read
 * on a day it covers, on a day before it, in a language it lacks, at an article it
 * lacks, and by act id and anchor.
 */
import { randomInt } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/lib/db/client";
import {
  legalActIdentifiers,
  legalActNames,
  legalActs,
  legalActVersions,
  legalProvisions,
} from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { cite, contentHashOf } from "../cite";

const RUN = process.env.INTEGRATION === "1";

describe.skipIf(!RUN)("cite", () => {
  // A number no real act has.
  const number = `9${randomInt(100, 999)}.${randomInt(1000, 9999)}`;
  const text = "1) Die Frist beträgt zehn Tage.\n2) Sie beginnt mit der Zustellung.";
  let actId = "";
  let versionId = "";
  let sourceId = "";

  beforeAll(async () => {
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: "cite-test",
        retrievedAt: new Date(),
        url: "https://example.org/cite-test",
        contentSha256: "c".repeat(64),
        snapshotKey: "memory/cite-test",
        importerVersion: "cite-test-1",
        licenceSpdx: "CC0-1.0",
      })
      .returning({ id: sources.id });
    sourceId = source!.id;
    const [act] = await db
      .insert(legalActs)
      .values({ authority: "li", kind: "statute", inForce: true, sourceId })
      .returning({ id: legalActs.id });
    actId = act!.id;
    await db.insert(legalActIdentifiers).values([
      { actId, scheme: "systematic_number", value: number, sourceId },
      { actId, scheme: "official_url", value: "https://example.org/act", sourceId },
    ]);
    await db
      .insert(legalActNames)
      .values({ actId, locale: "de", kind: "title", text: "Fristengesetz (FrG)", sourceId });
    const [version] = await db
      .insert(legalActVersions)
      .values({
        actId,
        lang: "de",
        inForceFrom: "2026-01-01",
        status: "consolidated",
        format: "html",
        sourceId,
      })
      .returning({ id: legalActVersions.id });
    versionId = version!.id;
    await db
      .insert(legalProvisions)
      .values({ versionId, path: "art_3", heading: "Art. 3 Frist", text, ord: 0 });
  });

  afterAll(async () => {
    await db.delete(legalProvisions).where(eq(legalProvisions.versionId, versionId));
    await db.delete(legalActVersions).where(eq(legalActVersions.id, versionId));
    await db.delete(legalActNames).where(eq(legalActNames.actId, actId));
    await db.delete(legalActIdentifiers).where(eq(legalActIdentifiers.actId, actId));
    await db.delete(legalActs).where(inArray(legalActs.id, [actId]));
  });

  it("reads an article by LR number on a day it is in force", async () => {
    const r = await cite(db, { ref: `LR ${number} Art. 3 Abs. 1`, on: "2026-06-01", lang: "de" });
    expect(r).toMatchObject({
      coverage: "held",
      jurisdiction: "LI",
      authority: "li",
      ref: `LR ${number} Art. 3 Abs. 1`,
      act: { id: actId, sr: number, title: "Fristengesetz (FrG)" },
      article: { path: "art_3", heading: "Art. 3 Frist", text, paragraph: "1" },
      version: {
        id: versionId,
        lang: "de",
        langFallback: false,
        validFrom: "2026-01-01",
        validTo: null,
      },
      officialUrl: "https://example.org/act",
      sourceUrl: "https://example.org/cite-test",
      pageContentSha256: "c".repeat(64),
      contentHash: contentHashOf(text),
      deadlines: [],
    });
  });

  it("finds an act by the abbreviation its title carries", async () => {
    const r = await cite(db, {
      ref: "Art. 3 FrG",
      jurisdiction: "LI",
      on: "2026-06-01",
      lang: "de",
    });
    expect(r.act?.id).toBe(actId);
  });

  it("answers German for a language it lacks, and says so", async () => {
    const r = await cite(db, { ref: `LR ${number} Art. 3`, on: "2026-06-01", lang: "fr" });
    expect(r.version).toMatchObject({ lang: "de", requestedLang: "fr", langFallback: true });
  });

  it("answers not_held for a day before the held version, not the newer text", async () => {
    const r = await cite(db, { ref: `LR ${number} Art. 3`, on: "2025-12-31", lang: "de" });
    expect(r).toMatchObject({ coverage: "not_held", article: null, contentHash: null });
    expect(r.held).toEqual({ validFrom: "2026-01-01", validTo: null });
  });

  it("answers partial for an article the act does not have", async () => {
    const r = await cite(db, { ref: `LR ${number} Art. 99`, on: "2026-06-01", lang: "de" });
    expect(r.coverage).toBe("partial");
    expect(r.version?.id).toBe(versionId);
  });

  it("answers not_held for a number Solon does not hold, and for SR numbers asked of LI", async () => {
    expect(
      (await cite(db, { ref: "LR 9.9999 Art. 1", on: "2026-06-01", lang: "de" })).coverage,
    ).toBe("not_held");
    const wrong = await cite(db, {
      ref: "SR 220 Art. 1",
      jurisdiction: "LI",
      on: "2026-06-01",
      lang: "de",
    });
    expect(wrong.error).toMatch(/CH law/);
  });

  it("reads by act id and anchor", async () => {
    const r = await cite(db, { act: actId, path: "art_3", on: "2026-06-01", lang: "de" });
    expect(r).toMatchObject({ coverage: "held", ref: `LR ${number} art_3` });
  });
});
