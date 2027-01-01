import { describe, expect, it } from "vitest";
import { readSuggestion, suggestMessages } from "../suggest";

describe("a suggested wording", () => {
  const original = "The Duke appoints the harbour master on a proposal of the Diet.";

  it("is asked for with the names found and what the other place calls its own", () => {
    const [system, user] = suggestMessages({
      heading: "Art. 2",
      text: original,
      lang: "en",
      model: "Islandia",
      target: "Mainland",
      names: [
        {
          term: "duke",
          kind: "office",
          name: "Duke",
          found: ["Duke"],
          count: 1,
          targetCalls: null,
        },
        {
          term: "diet",
          kind: "institution",
          name: "Diet",
          found: ["Diet"],
          count: 1,
          targetCalls: { text: "Assembly", lang: "en" },
        },
      ],
    });
    expect(system!.content).toContain("Answer with the rewritten provision only");
    expect(user!.content).toContain('Mainland calls its own "Assembly"');
    expect(user!.content).toContain("nothing is recorded that Mainland has in its place");
    expect(user!.content).toContain(original);
  });

  it("is believed only when it is a wording of about the provision's length", () => {
    expect(readSuggestion("The President appoints the harbour master.", original)).toBe(
      "The President appoints the harbour master.",
    );
    expect(readSuggestion("```\nThe President appoints the harbour master.\n```", original)).toBe(
      "The President appoints the harbour master.",
    );
    expect(readSuggestion(original, original)).toBeNull();
    expect(readSuggestion("  ", original)).toBeNull();
    expect(readSuggestion("No.", original)).toBeNull();
    expect(readSuggestion(`${original} `.repeat(4), original)).toBeNull();
  });
});
