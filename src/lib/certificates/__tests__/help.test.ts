import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

import { certificateHelp } from "../help";

describe("the assistant's button to certificates", () => {
  it("is there for a code and for an offer to give one", async () => {
    expect((await certificateHelp("Is ABCD-2345 real?", "en"))?.cards[0]?.href).toBe(
      "/certificates/ABCD2345",
    );
    expect((await certificateHelp("I want to give certificates to painters", "en"))?.cards).toEqual(
      [{ href: "/certificates/give", title: "do.give", detail: "doHint.give" }],
    );
  });
  it("leaves every other question about certificates to the assistant", async () => {
    for (const said of [
      "Who can issue a language certificate for naturalisation?",
      "Ist mein Sprachzertifikat für die Einbürgerung gültig?",
      "Wo kann ich mein Zertifikat ausstellen lassen?",
      "I need a certificate",
      "How do I register a dog?",
    ])
      expect(await certificateHelp(said, "en"), said).toBeNull();
  });
});
