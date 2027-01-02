import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PARLIAMENTRSO } from "@/lib/config/law";
import { STUB_CHARS, attachedDocumentUrl, documentFormat, documentText } from "../attached";
import { cutProvisions, linesOf, parseNode } from "../so-text";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name));
const linked = (html: string) =>
  attachedDocumentUrl(
    html,
    "https://parliamentrso.org/node/1",
    PARLIAMENTRSO.hosts,
    PARLIAMENTRSO.documentLinks,
  );

describe("an act printed as a page that links its document", () => {
  // The Parliament's page for the Tax Code, Part Two (node 5469, read 2026-11-10).
  const page = fixture("parliamentrso-node-5469.fixture.html").toString("utf8");
  const node = parseNode(page)!;

  it("is a door, not the act: a few words and links to Word files, the text's worded as such", () => {
    expect(linesOf(node.bodyHtml).length).toBeLessThan(STUB_CHARS);
    // Two files: the contents ("Содержание кодекса читать тут") and the text ("Текст кодекса скачать тут").
    expect(linked(node.bodyHtml)).toBe(
      "https://parliamentrso.org/sites/default/files/sites/default/files/source_images/nalogovyy_kodeks_respubliki_yuzhnaya_osetiya_ch.2_ispr_parl_0.doc",
    );
  });

  it("follows only a document on the publisher's own hosts", () => {
    expect(
      linked('<a href="https://elsewhere.example/code.doc">Текст</a><a href="/p.html">y</a>'),
    ).toBeNull();
  });

  it("guesses nothing when several documents are worded alike, and takes the only one there is", () => {
    expect(linked('<a href="/a.doc">Часть 1</a><a href="/b.doc">Часть 2</a>')).toBeNull();
    expect(linked('<a href="/a.doc">Часть 1</a>')).toBe("https://parliamentrso.org/a.doc");
  });

  it("reads the document's text, which cuts into its articles", async () => {
    // A two-article code written for the test, saved as a Word 97 file by LibreOffice.
    const text = await documentText(new Uint8Array(fixture("so-code-cut.doc")));
    expect(text).toContain("Статья 2. Налоговые ставки");
    const provisions = cutProvisions(text);
    expect(provisions.map((p) => p.path)).toEqual(expect.arrayContaining(["art_1", "art_2"]));
    expect(provisions.find((p) => p.path === "art_2")?.text).toContain("12 процентов");
  });

  it("records the document's format", () => {
    expect(documentFormat("https://x.org/a.doc")).toBe("doc");
    expect(documentFormat("https://x.org/a.docx?x=1")).toBe("docx");
  });

  // Lines of the Tax Code, Part Two, exactly as its Word file holds them (the file the page above
  // links, sha256 230b30c4…6672, read 2026-12-29): the opening to Art. 147, Art. 148, Art. 227 to
  // 229, and the list that closes the code. The file indents its headings with spaces and tabs,
  // prints one without a space, and lists another act's article on a line of its own.
  describe("the code as its file prints it", () => {
    const provisions = cutProvisions(
      fixture("so-tax-code-part-two.excerpts.fixture.txt").toString("utf8"),
    );
    const at = (path: string) => provisions.find((p) => p.path === path);

    it("finds an article whose heading the file indents", () => {
      expect(at("art_146")?.heading).toBe("Статья 146. Налогоплательщики");
      expect(at("art_228")?.heading).toBe("Статья 228. Налоговые ставки");
      expect(at("art_228")?.text).toContain(
        "1. Налоговая ставка устанавливается в размере 12 процентов, если иное не предусмотрено настоящей статьей.",
      );
      // Art. 227 ends where Art. 228 begins: the rate is no longer part of the article before it.
      expect(at("art_227")?.text).not.toContain("12 процентов");
    });

    it("finds an article printed without a space after the word", () => {
      expect(at("art_148")?.heading).toBe("Статья148. Объект налогообложения");
    });

    it("leaves a line that lists another act's article inside the article it stands in", () => {
      expect(provisions.map((p) => p.path)).not.toContain("art_5");
      expect(at("art_469")?.text).toContain(
        "Статья 5 Закон Республики Южная Осетия «О дорожном фонде»;",
      );
    });

    // Headings as the Civil Code, Part Two (parliamentrso.org/node/4933), and the law on the criminal
    // procedure code (node/4780) print them, read from Solon's copy on 2026-12-31.
    it("finds an article printed without a full stop, by its place in the count", () => {
      const code = cutProvisions(
        [
          "Статья 481. Обязанность продавца передать товар свободным от прав третьих лиц",
          "1. Продавец обязан передать товар.",
          "Статья 482 Обязанности покупателя и продавца в случае предъявления иска об изъятии товара",
          "Если третье лицо предъявит иск.",
          "Статья 849 . Права финансового агента на суммы, полученные от должника",
          "1. Агент.",
        ].join("\n"),
      );
      // The count starts at 481: the first heading carries its full stop, so it needs no neighbour.
      expect(code.map((p) => p.path)).toEqual(["art_481", "art_482", "art_849"]);

      const law = cutProvisions(
        [
          "Статья 14. Аудиопротоколирование",
          "Не применяется:",
          "Статья 259 Уголовно-процессуального кодекса Российской Федерации в части ведения аудиопротоколирования",
          "Статья 15. Вступление в силу",
          "Со дня опубликования.",
        ].join("\n"),
      );
      expect(law.map((p) => p.path)).toEqual(["art_14", "art_15"]);
    });

    it("keeps the chapters, and no line's indentation", () => {
      expect(at("ch_viii")?.heading).toBe("Раздел VIII. Республиканские налоги");
      expect(at("ch_21")?.heading).toBe("Глава 21. Налог на добавленную стоимость");
      for (const p of provisions) expect(p.text).not.toMatch(/^[ \t]|\n[ \t]/);
    });
  });
});
