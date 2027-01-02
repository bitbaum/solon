/**
 * Cutting held cantonal acts again from their snapshots, against a real
 * database. Runs only with INTEGRATION=1.
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { CANTONAL_DOCUMENTS, PARLIAMENTRSO } from "@/lib/config/law";
import { db } from "@/lib/db/client";
import { legalActs, legalActVersions, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import type { SnapshotStore } from "@/lib/places/importer/snapshots";
import { CANTONAL_IMPORTER_VERSION } from "../import-cantonal";
import { SO_TEXT_IMPORTER_VERSION } from "../import-so-text";
import { recutCantonalText, recutSoText } from "../recut";

const RUN = process.env.INTEGRATION === "1";

// As Neuchâtel prints it: "Article premier", notes glued to the numbers, paragraphs glued to the text.
const HTML = `<html><body><p>arrête:</p><p>Article premier2) Le département est compétent.</p><p>Art. 23) Le service informatique est l'exploitant.</p><p>Art. 3 1La commission est nommée.</p></body></html>`;
const bytes = new TextEncoder().encode(HTML);
const snapshots: SnapshotStore = {
  async put(sha) {
    return `memory/${sha}`;
  },
  async get() {
    return bytes;
  },
};

describe.skipIf(!RUN)("recutCantonalText", () => {
  it("cuts an act held whole into its articles, once, from its own snapshot", async () => {
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: CANTONAL_DOCUMENTS.key,
        retrievedAt: new Date(),
        url: "https://www.lexfind.ch/tol/1/de",
        contentSha256: "a".repeat(64),
        snapshotKey: "memory/test",
        importerVersion: "law-text-cantonal-1",
        licenceSpdx: CANTONAL_DOCUMENTS.licenceSpdx,
      })
      .returning({ id: sources.id });
    const actId = randomUUID();
    await db.insert(legalActs).values({
      id: actId,
      authority: "ne",
      kind: "ordinance",
      inForce: true,
      sourceId: source!.id,
    });
    const [version] = await db
      .insert(legalActVersions)
      .values({
        actId,
        lang: "de",
        inForceFrom: "2026-10-23",
        dateBasis: "retrieved",
        status: "consolidated",
        format: "html",
        sourceId: source!.id,
      })
      .returning({ id: legalActVersions.id });
    await db
      .insert(legalProvisions)
      .values({ versionId: version!.id, path: "text", heading: "", text: "whole", ord: 0 });

    const first = await recutCantonalText(db, { snapshots, authority: "ne" });
    expect(first.improved).toBeGreaterThanOrEqual(1);
    const rows = await db
      .select({ path: legalProvisions.path, text: legalProvisions.text })
      .from(legalProvisions)
      .where(eq(legalProvisions.versionId, version!.id))
      .orderBy(legalProvisions.ord);
    expect(rows.map((r) => r.path)).toEqual(["art_1", "art_2", "art_3"]);
    expect(rows[0]!.text).toBe("Le département est compétent.");
    const [src] = await db.select().from(sources).where(eq(sources.id, source!.id));
    expect(src!.importerVersion).toBe(CANTONAL_IMPORTER_VERSION);

    const again = await recutCantonalText(db, { snapshots, authority: "ne" });
    expect(again.examined).toBe(0);
  });

  it("keeps the mark of a text read by OCR, and leaves it alone once it carries the current version", async () => {
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: CANTONAL_DOCUMENTS.key,
        retrievedAt: new Date(),
        url: "https://www.lexfind.ch/tol/2/de",
        contentSha256: "c".repeat(64),
        snapshotKey: "memory/test-ocr",
        importerVersion: "law-text-cantonal-0+ocr",
        licenceSpdx: CANTONAL_DOCUMENTS.licenceSpdx,
      })
      .returning({ id: sources.id });
    const actId = randomUUID();
    await db.insert(legalActs).values({
      id: actId,
      authority: "ne",
      kind: "ordinance",
      inForce: true,
      sourceId: source!.id,
    });
    const [version] = await db
      .insert(legalActVersions)
      .values({
        actId,
        lang: "de",
        inForceFrom: "2026-10-24",
        dateBasis: "retrieved",
        status: "consolidated",
        format: "html",
        sourceId: source!.id,
      })
      .returning({ id: legalActVersions.id });
    await db
      .insert(legalProvisions)
      .values({ versionId: version!.id, path: "text", heading: "", text: "whole", ord: 0 });

    await recutCantonalText(db, { snapshots, authority: "ne" });
    const [src] = await db.select().from(sources).where(eq(sources.id, source!.id));
    expect(src!.importerVersion).toBe(`${CANTONAL_IMPORTER_VERSION}+ocr`);
    const again = await recutCantonalText(db, { snapshots, authority: "ne" });
    expect(again.examined).toBe(0);
  });
});

describe.skipIf(!RUN)("recutSoText", () => {
  const LAW = ["ЗАКОН", "Статья 1", "Статья 259 Кодекса не применяется.", "Статья 2", "Текст."];
  const reading: SnapshotStore = {
    async put(sha) {
      return `memory/${sha}`;
    },
    async get() {
      // The Parliament's page: the act's text in its body field.
      const body = LAW.map((l) => `<p>${l}</p>`).join("");
      return new TextEncoder().encode(
        `<div class="field field-name-body"><div property="content:encoded">${body}</div></div>`,
      );
    },
  };
  const held = (last: string) => [
    { path: "preamble", heading: "", text: LAW[0]! },
    { path: "art_1", heading: LAW[1]!, text: LAW[1]! },
    { path: "art_259", heading: LAW[2]!, text: LAW[2]! },
    { path: "art_2", heading: LAW[3]!, text: `${LAW[3]}\n${last}` },
  ];

  async function store(key: string, provisions: ReturnType<typeof held>) {
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: PARLIAMENTRSO.key,
        retrievedAt: new Date(),
        url: `https://parliamentrso.org/node/${key}`,
        contentSha256: key.padStart(64, "0"),
        snapshotKey: `memory/${key}`,
        importerVersion: "law-text-so-2",
        licenceSpdx: PARLIAMENTRSO.licenceSpdx,
      })
      .returning({ id: sources.id });
    const actId = randomUUID();
    await db.insert(legalActs).values({
      id: actId,
      authority: PARLIAMENTRSO.authority,
      kind: "statute",
      inForce: true,
      sourceId: source!.id,
    });
    const [version] = await db
      .insert(legalActVersions)
      .values({
        actId,
        lang: "ru",
        inForceFrom: "2026-10-25",
        dateBasis: "retrieved",
        status: "authentic",
        format: "html",
        sourceId: source!.id,
      })
      .returning({ id: legalActVersions.id });
    await db
      .insert(legalProvisions)
      .values(provisions.map((p, ord) => ({ ...p, versionId: version!.id, ord })));
    return { version: version!.id, source: source!.id };
  }

  it("takes out a heading that named another act's article, and nothing when a word would change", async () => {
    const same = await store("990001", held("Текст."));
    const other = await store("990002", held("Другой текст."));
    const report = await recutSoText(db, { snapshots: reading });
    expect(
      report.failures.filter((f) => [same.version, other.version].includes(f.version)),
    ).toEqual([]);
    const paths = async (versionId: string) =>
      (
        await db
          .select({ path: legalProvisions.path })
          .from(legalProvisions)
          .where(eq(legalProvisions.versionId, versionId))
          .orderBy(legalProvisions.ord)
      ).map((r) => r.path);
    expect(await paths(same.version)).toEqual(["preamble", "art_1", "art_2"]);
    expect(await paths(other.version)).toEqual(["preamble", "art_1", "art_259", "art_2"]);
    const [src] = await db.select().from(sources).where(eq(sources.id, same.source));
    expect(src!.importerVersion).toBe(SO_TEXT_IMPORTER_VERSION);
  });
});
