import { describe, expect, it } from "vitest";
import {
  articleLabel,
  authorOf,
  canSeeDraft,
  draftProblems,
  draftRef,
  lawContentHash,
  lawDraftFromQuery,
  lawRefLabel,
  lawTarget,
  ownerNameOf,
  parseLawTarget,
  proposerName,
  publicAuthor,
  TARGET_MAX,
  type LawContent,
} from "../law-draft";
import { rawQueryString } from "../proposal-draft";
import { anchorsOf, parseRef } from "@/lib/law/cite/ref";

const ev = (n: number) => `https://www.bfs.admin.ch/example/${n}`;

describe("lawDraftFromQuery", () => {
  it("reads the link and applies its limits", () => {
    const p = lawDraftFromQuery({
      act: " BetmG 19b ",
      title: "t".repeat(300),
      summary: "s".repeat(1500),
      why: "w".repeat(5000),
      after: "a".repeat(5000),
    });
    expect(p.act).toBe("BetmG 19b");
    expect(p.jurisdiction).toBe("CH");
    expect(p.title).toHaveLength(200);
    expect(p.summary).toHaveLength(1000);
    expect(p.why).toHaveLength(4000);
    expect(p.after).toHaveLength(4000);
  });

  it("keeps up to ten https links, once each, and counts the others", () => {
    const links = [ev(0), ev(0), "http://bfs.admin.ch/x", "javascript:alert(1)", "data:text/html,x"];
    for (let n = 1; n < 15; n++) links.push(ev(n));
    const p = lawDraftFromQuery({ ev: [...links, "https://user:pw@admin.ch/"] });
    expect(p.evidence).toHaveLength(10);
    expect(new Set(p.evidence).size).toBe(10);
    expect(p.refused).toBe(4);
  });

  it("accepts only biaslens and an https source address", () => {
    expect(lawDraftFromQuery({ src: "biaslens" }).source).toBe("biaslens");
    expect(lawDraftFromQuery({ src: "evil" }).source).toBe("direct");
    expect(lawDraftFromQuery({ src_url: "http://example.org" }).sourceUrl).toBeNull();
    expect(
      lawDraftFromQuery({ src_url: `https://example.org/${"x".repeat(600)}` }).sourceUrl,
    ).toBeNull();
    expect(lawDraftFromQuery({ src_url: "https://example.org/a" }).sourceUrl).toBe(
      "https://example.org/a",
    );
  });

  it("opens with no title, and names no jurisdiction Solon lacks", () => {
    expect(lawDraftFromQuery({}).title).toBe("");
    expect(lawDraftFromQuery({ j: "li" }).jurisdiction).toBe("LI");
    expect(lawDraftFromQuery({ j: "DE" }).jurisdiction).toBeNull();
  });

  it("carries repeated links through sign-in, in a link that loads", () => {
    const q = {
      act: "BetmG",
      art: "art_19_b",
      title: "[test] " + "t".repeat(193),
      why: "w".repeat(4000),
      after: "a".repeat(4000),
      summary: "s".repeat(1000),
      ev: Array.from({ length: 10 }, (_, n) => `${ev(n)}?q=${"x".repeat(100)}`),
    };
    const query = rawQueryString(q);
    expect(new URLSearchParams(query).getAll("ev")).toHaveLength(10);
    expect(query.length).toBeLessThan(12_000);
  });
});

describe("which article", () => {
  const target = (act: string, art: string) => {
    const ref = draftRef(act, art);
    const parsed = parseRef(ref!);
    if (!parsed.ok) throw new Error(parsed.error);
    return anchorsOf(parsed.ref.article, parsed.ref.marker);
  };

  it.each(["art_19_b", "art_19b", "19b", "Art. 19b"])("%s is one article", (art) => {
    expect(target("BetmG", art)).toEqual(["art_19_b", "art_19b", "par_19_b", "par_19b"]);
  });

  it.each(["art_260bis", "art_260_bis", "260bis"])("%s is one article", (art) => {
    expect(target("StGB", art)[0]).toBe("art_260_bis");
  });

  it("reads Liechtenstein's §", () => {
    expect(target("ABGB", "par_1")[0]).toBe("par_1");
  });

  it("takes the article from act, unless art is given", () => {
    expect(draftRef("BetmG 19b", "")).toBe("Art. 19b BetmG");
    expect(draftRef("StGB 260bis", "")).toBe("Art. 260bis StGB");
    expect(draftRef("SR 812.121 Art. 19b Abs. 2", "")).toBe("SR 812.121 Art. 19b");
    expect(draftRef("812.121", "19b")).toBe("Art. 19b SR 812.121");
    expect(draftRef("SR 812.121", "art_19_b")).toBe("Art. 19b SR 812.121");
    expect(draftRef("BetmG 19b", "art_8")).toBe("Art. 8 BetmG");
  });

  it("asks when it cannot tell", () => {
    expect(draftRef("BetmG", "")).toBeNull();
    expect(draftRef("SR 220", "")).toBeNull();
    expect(draftRef("", "19b")).toBeNull();
    expect(draftRef("BetmG", "nonsense")).toBeNull();
  });

  it("writes a target that reads back", () => {
    const t = lawTarget("CH", "812.121", "art_19_b");
    expect(t).toBe("law:CH:812.121#art_19_b");
    expect(t.length).toBeLessThanOrEqual(TARGET_MAX);
    expect(parseLawTarget(t)).toEqual({ jurisdiction: "CH", number: "812.121", path: "art_19_b" });
    expect(lawRefLabel(t)).toBe("BetmG Art. 19b");
    expect(lawRefLabel("law:CH:999.9#art_1")).toBe("SR 999.9 Art. 1");
    expect(articleLabel("par_1")).toBe("§ 1");
    expect(parseLawTarget("orangecat:allocation_policy:x")).toBeNull();
  });
});

const content: LawContent = {
  before: "Old words.",
  after: "New words.",
  evidence: ["https://www.bfs.admin.ch/example"],
  route: ["ch-petition"],
  source: { kind: "direct", url: null },
  summary: "",
  base: { lang: "de", versionId: "v1", sha256: "sha256:00" },
  author: { name: "A citizen", showName: false },
};

describe("content and author", () => {
  it("has a fixed hash", () => {
    expect(lawContentHash(content)).toBe(
      "d12b09b5967c98e0e2c9011aa27a19c6f80cacb8ec0062fdc619d6b21c54e265",
    );
  });

  it("publishes a name only when asked, and never an address", () => {
    expect(authorOf("Ada", false)).toEqual({ name: "A citizen", showName: false });
    expect(authorOf("Ada", true)).toEqual({ name: "Ada", showName: true });
    expect(ownerNameOf("ada@example.org")).toBe("A citizen");
    expect(ownerNameOf("  ")).toBe("A citizen");
    expect(publicAuthor({ author: { name: "Ada", showName: false } })).toBe("A citizen");
    expect(publicAuthor(null)).toBe("A citizen");
  });

  it("names the member for every proposal that did not come from a draft", () => {
    const proposer = { displayName: "Member" };
    expect(proposerName({ target: null, proposedContent: null, proposer })).toBe("Member");
    expect(
      proposerName({ target: "law:CH:812.121#art_19_b", proposedContent: null, proposer }),
    ).toBe("Member");
    expect(
      proposerName({ target: "law:CH:812.121#art_19_b", proposedContent: content, proposer }),
    ).toBe("A citizen");
  });

  it("says what still stops a save", () => {
    const d = { title: "T", why: "W", before: "a\r\nb", after: "a\nb" };
    expect(draftProblems(d)).toEqual(["change"]);
    expect(draftProblems({ ...d, after: "a\nc", why: " " })).toEqual(["why"]);
    expect(draftProblems({ ...d, title: "", after: "c" })).toEqual(["title"]);
  });
});

describe("who reads a draft", () => {
  it.each([
    ["anonymous", null, "founder", false],
    ["another account", "other", "founder", false],
    ["the owner", "owner", "founder", true],
    ["the founder", "founder", "founder", true],
    ["a would-be founder when none is named", "founder", null, false],
    ["the owner when no founder is named", "owner", null, true],
  ])("%s", (_, viewer, founder, seen) => {
    expect(canSeeDraft("owner", viewer, founder)).toBe(seen);
  });
});
