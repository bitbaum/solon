import { describe, expect, it } from "vitest";
import {
  buildCandidates,
  buildCite,
  contentHashOf,
  officialUrlOf,
  pickVersion,
  readCiteQuery,
  type VersionRow,
} from "../cite";
import { citeHeaders, notModified } from "../http";
import { parseRef } from "../ref";
import { OR_31_ACT, OR_31_ROW, SCHKG_74_ACT, SCHKG_74_ROW } from "./fixtures";

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://solon.orangecat.ch";

describe("cite answer", () => {
  it("OR 31: held, the article, the version, the publisher, the hash and the curated deadline", () => {
    const r = buildCite({
      ref: "Art. 31 OR",
      act: OR_31_ACT,
      abbreviation: "OR",
      paragraph: null,
      on: "2026-12-07",
      lang: "de",
      row: OR_31_ROW,
    });
    expect(r).toMatchObject({
      coverage: "held",
      jurisdiction: "CH",
      authority: "ch",
      ref: "Art. 31 OR",
      act: { id: OR_31_ACT.id, sr: "220", abbreviation: "OR" },
      article: { path: "art_31", heading: "Art. 31" },
      version: { lang: "de", requestedLang: "de", langFallback: false, validFrom: "2026-10-01" },
      officialUrl: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_31",
      sourceUrl: OR_31_ROW.sourceUrl,
      solonUrl: `${SITE}/law/${OR_31_ACT.id}?at=art_31`,
      pageContentSha256: OR_31_ROW.pageContentSha256,
      contentHash: contentHashOf(OR_31_ROW.text!),
    });
    expect(r.deadlines).toEqual([
      expect.objectContaining({
        id: "ch-or-31-1-anfechtung-willensmangel",
        period: "P1Y",
        quote: "binnen Jahresfrist",
        quoteFound: true,
        computation: expect.objectContaining({ unit: "years", computationRef: "OR 77-78" }),
      }),
    ]);
    expect(r.candidates).toBeUndefined();
  });

  it("SchKG 74: the objection period, found in the held words", () => {
    const r = buildCite({
      ref: "Art. 74 SchKG",
      act: SCHKG_74_ACT,
      abbreviation: "SchKG",
      paragraph: null,
      on: "2026-12-07",
      lang: "de",
      row: SCHKG_74_ROW,
    });
    expect(r.coverage).toBe("held");
    expect(r.deadlines).toHaveLength(1);
    expect(r.deadlines[0]).toMatchObject({
      period: "P10D",
      quoteFound: true,
      computation: { unit: "days", startRule: "day_after", courtHolidays: false },
    });
  });

  it("falls back to German when the language asked is not held, and says so", () => {
    const r = buildCite({
      ref: "Art. 31 OR",
      act: OR_31_ACT,
      paragraph: null,
      on: "2026-12-07",
      lang: "fr",
      row: OR_31_ROW,
    });
    expect(r.version).toMatchObject({ lang: "de", requestedLang: "fr", langFallback: true });
  });

  it("answers not_held, never the newer text, for a day before the held version", () => {
    const r = buildCite({
      ref: "Art. 31 OR",
      act: OR_31_ACT,
      paragraph: null,
      on: "2020-01-01",
      lang: "de",
      row: null,
      held: { validFrom: "2026-10-01", validTo: null },
    });
    expect(r).toMatchObject({
      coverage: "not_held",
      article: null,
      version: null,
      contentHash: null,
    });
    expect(r.held).toEqual({ validFrom: "2026-10-01", validTo: null });
    expect(r.reason).toMatch(/from 2026-10-01, not on 2020-01-01/);
  });

  it("answers partial when the act is held but the article is not", () => {
    const row: VersionRow = { ...OR_31_ROW, path: null, heading: null, text: null };
    const r = buildCite({
      ref: "Art. 9999 OR",
      act: OR_31_ACT,
      paragraph: null,
      on: "2026-12-07",
      lang: "de",
      row,
    });
    expect(r).toMatchObject({ coverage: "partial", article: null, deadlines: [] });
    expect(r.version?.id).toBe(OR_31_ROW.versionId);
  });

  it("marks a deadline whose quote is no longer in the words", () => {
    const row = {
      ...SCHKG_74_ROW,
      text: "Der Rechtsvorschlag ist innert zwanzig Tagen zu erklären.",
    };
    const r = buildCite({
      ref: "Art. 74 SchKG",
      act: SCHKG_74_ACT,
      paragraph: null,
      on: "2030-01-01",
      lang: "de",
      row,
    });
    expect(r.deadlines[0]!.quoteFound).toBe(false);
  });

  it("lists both acts an ambiguous abbreviation names", () => {
    const parsed = parseRef("ZPO 1");
    if (!parsed.ok) throw new Error(parsed.error);
    const li = { ...OR_31_ACT, id: "li-zpo", authority: "li", number: "271.0", title: "ZPO (LI)" };
    const ch = {
      ...OR_31_ACT,
      id: "ch-zpo",
      number: "272",
      title: "Schweizerische Zivilprozessordnung",
    };
    const r = buildCandidates(parsed.ref, [ch, li]);
    expect(r.coverage).toBe("partial");
    expect(r.article).toBeNull();
    expect(r.candidates!.map((c) => [c.jurisdiction, c.act.abbreviation])).toEqual([
      ["CH", "ZPO"],
      ["LI", "ZPO"],
    ]);
    expect(r.candidates![1]!.cite).toBe("/api/v1/law/cite?ref=Art.%201%20ZPO&jurisdiction=LI");
  });
});

describe("cite pieces", () => {
  it("hashes the words NFC-normalized, with \\n line ends, trimmed", () => {
    const a = contentHashOf("Mängel\r\nZeile  ");
    expect(a).toBe(contentHashOf("Mängel\nZeile"));
    expect(a).toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it("picks the version with the article, in the language asked, else German", () => {
    const de = { ...OR_31_ROW };
    const fr = { ...OR_31_ROW, lang: "fr", versionId: "fr" };
    const frNoArticle = { ...fr, path: null, text: null };
    expect(pickVersion([de, fr], "fr", ["art_31"])!.lang).toBe("fr");
    expect(pickVersion([de, frNoArticle], "fr", ["art_31"])!.lang).toBe("de");
    expect(pickVersion([fr, de], "it", ["art_31"])!.lang).toBe("de");
    const par = { ...de, path: "par_1" };
    const art = { ...de, path: "art_1" };
    expect(pickVersion([art, par], "de", ["par_1", "art_1"])!.path).toBe("par_1");
    expect(pickVersion([], "de", [])).toBeNull();
  });

  it("points at Fedlex in the version's language, at the article", () => {
    const url = "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de";
    expect(officialUrlOf(url, "fr", "art_31")).toBe(
      "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/fr#art_31",
    );
    expect(officialUrlOf("https://www.gesetze.li/konso/1926004000", "de", "art_1")).toBe(
      "https://www.gesetze.li/konso/1926004000",
    );
    expect(officialUrlOf(null, "de", null)).toBeNull();
  });

  it("validates the query", () => {
    expect(readCiteQuery({ ref: "OR 31", today: "2026-12-07" })).toEqual({
      ok: true,
      input: {
        ref: "OR 31",
        act: undefined,
        path: undefined,
        jurisdiction: undefined,
        on: "2026-12-07",
        lang: "de",
      },
    });
    expect(readCiteQuery({ ref: "OR 31", jurisdiction: "li" })).toMatchObject({
      ok: true,
      input: { jurisdiction: "LI" },
    });
    expect(readCiteQuery({ ref: "OR 31", jurisdiction: "DE" }).ok).toBe(false);
    expect(readCiteQuery({ ref: "OR 31", on: "2020-13-45" }).ok).toBe(false);
    expect(readCiteQuery({ ref: "OR 31", lang: "en" }).ok).toBe(false);
    expect(readCiteQuery({}).ok).toBe(false);
    expect(readCiteQuery({ act: "not-a-uuid", path: "art_31" }).ok).toBe(false);
    expect(readCiteQuery({ act: "75a0a640-b32c-4336-a670-fa4d3aa67826", path: "art_31" }).ok).toBe(
      true,
    );
    expect(
      readCiteQuery({ ref: "OR 31", act: "75a0a640-b32c-4336-a670-fa4d3aa67826", path: "art_31" })
        .ok,
    ).toBe(false);
  });

  it("caches an hour and answers 304 to the hash it gave", () => {
    const hash = contentHashOf("x");
    expect(citeHeaders(hash)).toEqual({
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ETag: `"${hash}"`,
    });
    expect(citeHeaders(null)).not.toHaveProperty("ETag");
    expect(notModified(`"${hash}"`, hash)).toBe(true);
    expect(notModified(`W/"other", "${hash}"`, hash)).toBe(true);
    expect(notModified(`"other"`, hash)).toBe(false);
    expect(notModified(null, hash)).toBe(false);
    expect(notModified("*", null)).toBe(false);
  });
});
