import { describe, expect, it } from "vitest";
import { anchorsOf, parseRef } from "../ref";

const read = (s: string) => {
  const r = parseRef(s);
  if (!r.ok) throw new Error(r.error);
  return r.ref;
};

describe("reading a citation", () => {
  it.each([
    ["OR 31", { kind: "abbreviation", value: "OR" }, "31", null, "Art. 31 OR"],
    ["Art. 31 OR", { kind: "abbreviation", value: "OR" }, "31", null, "Art. 31 OR"],
    ["OR Art. 31", { kind: "abbreviation", value: "OR" }, "31", null, "Art. 31 OR"],
    ["Art. 31a Abs. 2 OR", { kind: "abbreviation", value: "OR" }, "31a", "2", "Art. 31a Abs. 2 OR"],
    ["art 31a abs 2 OR", { kind: "abbreviation", value: "OR" }, "31a", "2", "Art. 31a Abs. 2 OR"],
    ["Art. 6bis BV", { kind: "abbreviation", value: "BV" }, "6bis", null, "Art. 6bis BV"],
    ["Art. 6 bis BV", { kind: "abbreviation", value: "BV" }, "6bis", null, "Art. 6bis BV"],
    [
      "Art. 74 Abs. 1 SchKG",
      { kind: "abbreviation", value: "SchKG" },
      "74",
      "1",
      "Art. 74 Abs. 1 SchKG",
    ],
    [
      "Art. 321 al. 2 CPC",
      { kind: "abbreviation", value: "CPC" },
      "321",
      "2",
      "Art. 321 Abs. 2 CPC",
    ],
    [
      "art. 5 cpv. 1 Cost.",
      { kind: "abbreviation", value: "Cost" },
      "5",
      "1",
      "Art. 5 Abs. 1 Cost",
    ],
    [
      "Art. 271a Abs. 1 lit. e OR",
      { kind: "abbreviation", value: "OR" },
      "271a",
      "1",
      "Art. 271a Abs. 1 OR",
    ],
    [
      "SR 220 Art. 31",
      { kind: "number", system: "SR", value: "220" },
      "31",
      null,
      "SR 220 Art. 31",
    ],
    [
      "Art. 31 SR 220",
      { kind: "number", system: "SR", value: "220" },
      "31",
      null,
      "SR 220 Art. 31",
    ],
    [
      "RS 281.1 art. 74",
      { kind: "number", system: "SR", value: "281.1" },
      "74",
      null,
      "SR 281.1 Art. 74",
    ],
    [
      "LR 216.0 Art. 1",
      { kind: "number", system: "LR", value: "216.0" },
      "1",
      null,
      "LR 216.0 Art. 1",
    ],
  ])("%s", (input, act, article, paragraph, normalized) => {
    const ref = read(input);
    expect(ref.act).toEqual(act);
    expect(ref.article).toBe(article);
    expect(ref.paragraph).toBe(paragraph);
    expect(ref.marker).toBe("art");
    expect(ref.normalized).toBe(normalized);
  });

  it("reads § as Liechtenstein's paragraph-numbered codes write it", () => {
    const ref = read("§ 1 ABGB");
    expect(ref).toMatchObject({ article: "1", marker: "par", normalized: "§ 1 ABGB" });
    expect(read("ABGB § 1295 Abs. 1")).toMatchObject({ article: "1295", paragraph: "1" });
  });

  it.each(["", "OR", "Art. 31", "OR ZGB 31", "SR 220 OR 31", "hello world 31 32", "x".repeat(121)])(
    "refuses %j with a reason",
    (input) => {
      const r = parseRef(input);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.length).toBeGreaterThan(5);
    },
  );

  it("orders the anchors the way the citation marked the article", () => {
    expect(anchorsOf("31", "art")).toEqual(["art_31", "par_31"]);
    expect(anchorsOf("31a", "art")).toEqual(["art_31_a", "art_31a", "par_31_a", "par_31a"]);
    expect(anchorsOf("1", "par")).toEqual(["par_1", "art_1"]);
    expect(anchorsOf("6bis", "art")[0]).toBe("art_6_bis");
    expect(anchorsOf("x", "art")).toEqual([]);
  });
});
