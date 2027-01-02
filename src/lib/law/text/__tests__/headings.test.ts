import { describe, expect, it } from "vitest";
import { headingNumber, onlyDropsHeadings, opensProvision } from "../headings";
import { cutArticles } from "../plan-copy";
import { cutProvisions } from "../so-text";

const paths = (cut: { path: string }[]) => cut.map((p) => p.path);

describe("a line that begins like a heading", () => {
  const line = (number: number | null, words: string, stopped = false) => ({
    number,
    words,
    stopped,
  });

  it("opens a provision when its number stands alone or ends with a full stop, whatever the count", () => {
    expect(opensProvision(line(12, ""), 3)).toBe(true);
    expect(opensProvision(line(228, "Налоговые ставки", true), 3)).toBe(true);
  });

  it("without a full stop, opens one only if it follows in the count and reads like a title", () => {
    expect(opensProvision(line(482, "Обязанности покупателя"), 481)).toBe(true);
    expect(opensProvision(line(485, "Цена товара"), 482)).toBe(true);
    expect(opensProvision(line(259, "Уголовно-процессуального кодекса"), 4)).toBe(false);
    expect(opensProvision(line(5, "Закон «О дорожном фонде»;"), 4)).toBe(false);
    expect(opensProvision(line(3, "раздела II настоящего Закона вступает в силу"), 3)).toBe(false);
  });

  it("begins chapters again at 1, and no article", () => {
    expect(opensProvision(line(1, "ОБЩИЕ ПОЛОЖЕНИЯ"), 9, { restarts: true })).toBe(true);
    expect(opensProvision(line(1, "Общие положения"), 9)).toBe(false);
  });

  it("is counted in Roman and in Arabic figures", () => {
    expect(["IV", "xli", "47.1", "12", "premier"].map(headingNumber)).toEqual([
      4,
      41,
      47,
      12,
      null,
    ]);
  });
});

describe("a law that names another act's articles and chapters on lines of their own", () => {
  const LAW = `ЗАКОН
Статья 4
Статья 259 Уголовно-процессуального кодекса в части протоколирования не применяется.
Статья 5
Решение может быть обжаловано.
Статья 11
Глава 42 Уголовно-процессуального кодекса не применяется.
Глава 47.1 Уголовно-процессуального кодекса, за исключением статьи 401.2, не применяется.
Статья 12
Часть 1 статьи 29 изложить в следующей редакции:`;

  it("keeps them inside the article that says so", () => {
    const cut = cutProvisions(LAW);
    expect(paths(cut)).toEqual(["preamble", "art_4", "art_5", "art_11", "art_12"]);
    expect(cut[1]!.text).toContain("Статья 259 Уголовно-процессуального кодекса");
    expect(cut[3]!.text.split("\n")).toHaveLength(3);
  });

  it("still cuts a code's own parts and chapters, with or without a full stop", () => {
    expect(
      paths(
        cutProvisions(`РАЗДЕЛ I ОБЩИЕ ПОЛОЖЕНИЯ
Глава 1. Основы
Статья 1. Предмет
РАЗДЕЛ II ПРАВА
Глава 1 Граждане
Статья 2. Права
Глава 2 Организации
Статья 3. Обязанности`),
      ),
    ).toEqual(["ch_i", "ch_1", "art_1", "ch_ii", "ch_1-2", "art_2", "ch_2", "art_3"]);
  });

  it("is read the same way from a copy in any language, a sentence on a heading's line kept", () => {
    expect(
      paths(
        cutArticles(`Article 1 The State is a republic.
Article 2 Its language is set by law.
Article 259 of the Criminal Code does not apply.
Article 3
Every person is equal.
Article 9. Repealed.`),
      ),
    ).toEqual(["art_1", "art_2", "art_3", "art_9"]);
  });
});

describe("a new cut with fewer provisions", () => {
  const p = (heading: string, text = heading) => ({ heading, text });
  const held = [
    p("", "ЗАКОН"),
    p("Статья 4"),
    p("Статья 259 УПК"),
    p("Статья 5", "Статья 5\nТекст"),
  ];

  it("is the better one when it takes a heading out and changes no word", () => {
    const cut = [held[0]!, p("Статья 4", "Статья 4\nСтатья 259 УПК"), held[3]!];
    expect(onlyDropsHeadings(held, cut)).toBe(true);
  });

  it("is refused when a word is lost, a heading is new, or nothing is taken out", () => {
    expect(onlyDropsHeadings(held, [held[0]!, held[1]!, held[3]!])).toBe(false);
    expect(
      onlyDropsHeadings(held, [
        held[0]!,
        p("Статья 4\nСтатья 259", "Статья 4\nСтатья 259 УПК"),
        held[3]!,
      ]),
    ).toBe(false);
    expect(onlyDropsHeadings(held, held)).toBe(false);
  });
});
