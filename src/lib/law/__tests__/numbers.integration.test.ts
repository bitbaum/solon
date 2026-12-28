/**
 * An act counts once however many languages it is held in, by its text in
 * force, headings included. Runs only with INTEGRATION=1.
 */
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CANTONAL_DOCUMENTS } from "@/lib/config/law";
import { db } from "@/lib/db/client";
import { legalActNames, legalActs, legalActVersions, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { loadLawNumbers, versionCharacters } from "../numbers";

const RUN = process.env.INTEGRATION === "1";

describe.skipIf(!RUN)("loadLawNumbers", () => {
  it("measures an act once, in German where there is a German text", async () => {
    const before = (await loadLawNumbers(db, ["vs"]))[0];
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: CANTONAL_DOCUMENTS.key,
        retrievedAt: new Date(),
        url: "https://example.org/numbers",
        contentSha256: "c".repeat(64),
        snapshotKey: "memory/test",
        importerVersion: "test",
        licenceSpdx: CANTONAL_DOCUMENTS.licenceSpdx,
      })
      .returning({ id: sources.id });
    const actId = randomUUID();
    const sourceId = source!.id;
    await db
      .insert(legalActs)
      .values({ id: actId, authority: "vs", kind: "statute", inForce: true, sourceId });
    await db
      .insert(legalActNames)
      .values({ actId, locale: "de", kind: "title", text: "Langes Gesetz", sourceId });
    const characters = 90_000;
    for (const [lang, to, length] of [
      ["de", null, characters],
      ["fr", null, characters + 500],
      ["de", "2020-12-31", 10],
    ] as const) {
      const [version] = await db
        .insert(legalActVersions)
        .values({
          actId,
          lang,
          inForceFrom: to ? "2020-01-01" : "2021-01-01",
          inForceTo: to,
          status: "consolidated",
          format: "html",
          sourceId,
        })
        .returning({ id: legalActVersions.id });
      await db.insert(legalProvisions).values({
        versionId: version!.id,
        path: "art_1",
        heading: "Art. 1",
        // Not indexable as one long word: the search index refuses a word over 2 KB only with a notice.
        text: "ab ".repeat(length).slice(0, length - 6),
        ord: 0,
      });
      if (lang === "de" && !to) expect(await versionCharacters(db, version!.id)).toBe(characters);
    }
    const after = (await loadLawNumbers(db, ["vs"]))[0]!;
    expect(after.acts).toBe((before?.acts ?? 0) + 1);
    expect(after.characters).toBe((before?.characters ?? 0) + characters);
    expect(after.longest[0]).toMatchObject({ id: actId, title: "Langes Gesetz", characters });
  });
});
