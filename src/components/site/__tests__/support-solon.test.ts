import { describe, expect, it } from "vitest";
import de from "../../../../messages/de.json";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";
import it_ from "../../../../messages/it.json";
import ja from "../../../../messages/ja.json";
import ko from "../../../../messages/ko.json";
import ru from "../../../../messages/ru.json";
import zh from "../../../../messages/zh.json";
import { SUPPORT_HREF } from "@/lib/site-config";

const locales = { en, de, fr, it: it_, ru, zh, ja, ko } as Record<
  string,
  { Support: { title: string; body: string; footer: string; button: string } }
>;

describe("Support Solon", () => {
  it("links to Solon's OrangeCat project, not to a wallet", () => {
    expect(SUPPORT_HREF).toBe(
      "https://www.orangecat.ch/projects/d380535d-58c9-4a8c-9c57-c073f5111be8#pay",
    );
  });

  it("says the English text exactly", () => {
    expect(en.Support.button).toBe("Support Solon on OrangeCat");
    expect(en.Support.body).toBe(
      "Solon stays free to read: the law, the statistics, and Ask the law. Keeping every act, every amendment, and the numbers beside them is not free. If this is useful, please support Solon. Today that is a Bitcoin donation, not a subscription. Francs and cards aren't available yet.",
    );
  });

  for (const [locale, m] of Object.entries(locales))
    it(`is in ${locale} and shows no wallet address`, () => {
      for (const text of Object.values(m.Support)) {
        expect(text).toBeTruthy();
        expect(text).not.toMatch(/\b(bc1|[13][a-km-zA-HJ-NP-Z1-9]{25,34})\b/);
      }
    });
});
