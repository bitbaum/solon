import { describe, expect, it } from "vitest";
import de from "../../../../../messages/de.json";
import en from "../../../../../messages/en.json";
import fr from "../../../../../messages/fr.json";
import it_ from "../../../../../messages/it.json";
import ja from "../../../../../messages/ja.json";
import ko from "../../../../../messages/ko.json";
import ru from "../../../../../messages/ru.json";
import zh from "../../../../../messages/zh.json";
import { LAW_TOOLS } from "../../tools";
import { ACTIVITY_TOOLS, searchWords } from "../activity";

type Messages = { Law: { ask: { activity: { other: string; tools: Record<string, string> } } } };
const locales: Record<string, Messages> = { en, de, fr, it: it_, ru, zh, ja, ko } as never;

describe("the research steps a reader sees", () => {
  it("covers every tool the research step can call", () => {
    for (const t of LAW_TOOLS) expect(ACTIVITY_TOOLS as readonly string[]).toContain(t.name);
  });

  for (const [locale, messages] of Object.entries(locales)) {
    it(`has plain words for every tool in ${locale}`, () => {
      const { tools, other } = messages.Law.ask.activity;
      expect(other).toBeTruthy();
      for (const name of ACTIVITY_TOOLS) {
        const text = tools[name];
        expect(text, `${locale}: ${name} has no sentence`).toBeTruthy();
        expect(text).not.toMatch(/law_|web_|_|[[{]/);
      }
    });
  }

  it("turns a search's JSON into words", () => {
    expect(searchWords('["Urlaub","Bezahlt"]')).toBe("urlaub, bezahlt");
    expect(searchWords('[["Urlaub","Ferien"],["Bezahlt"]]')).toBe("urlaub, ferien, bezahlt");
    expect(searchWords('"holiday pay"')).toBe("holiday pay");
    expect(searchWords("{broken")).toBe("");
    expect(searchWords("")).toBe("");
  });
});
