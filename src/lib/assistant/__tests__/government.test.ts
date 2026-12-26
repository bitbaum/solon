import { describe, expect, it } from "vitest";
import { PROCESSES } from "@/lib/config/services/zurich/processes";
import {
  dealingCards,
  dealingSources,
  GOVERNMENT_TOOLS,
  governmentPage,
  likelyDealings,
  runGovernmentTool,
  urgent,
} from "../government";

const textOf = (sources: readonly { text: string }[]) => sources.map((s) => s.text).join("\n");

describe("what the assistant knows of Zürich's authorities", () => {
  it("shows the model every dealing there is, by its name", () => {
    const listed = GOVERNMENT_TOOLS[0]!.function.description;
    for (const p of PROCESSES) expect(listed).toContain(`${p.id}: ${p.title.en}`);
  });

  it("cuts no dealing: every source fits the length a source may have", () => {
    for (const p of PROCESSES)
      for (const locale of ["en", "de"] as const)
        for (const s of dealingSources(p, locale)) {
          expect(s.text.length, `${p.id}: ${s.text.slice(0, 60)}`).toBeLessThanOrEqual(1200);
          expect(s.href).toBe(`/government/zurich/do/${p.id}`);
        }
  });

  it("answers a learner driver with an N permit: yes, with the paper that proves who they are", () => {
    const asked = "i wanna start driving a car. i have status n.";
    const got = runGovernmentTool("zurich_dealings", { ids: ["learner-permit"] }, "en", asked)!;
    const text = textOf(got.sources!);
    expect(text).toContain("also N, F and S");
    expect(text).toContain("1. Take the first-aid course");
  });

  it("gives the rule of the permit the reader named, and only that one", () => {
    const got = runGovernmentTool(
      "zurich_dealings",
      { ids: ["gmbh"] },
      "en",
      "I have an N permit",
    )!;
    const rules = textOf(got.sources!.filter((s) => s.text.includes("by residence permit")));
    expect(rules).toContain("N, asylum seeker: No.");
    expect(rules).not.toContain("C, settled");
  });

  it("reads the ids however a free model writes them, and says when none exists", () => {
    const run = (ids: unknown) => runGovernmentTool("zurich_dealings", { ids }, "en", "")!;
    expect(run("dog, rent-increase").summary).toBe("2 dealings read");
    expect(run(["dog", "dog", "nonsense"]).summary).toBe("1 dealings read");
    expect(run(undefined).sources).toEqual([]);
    expect(runGovernmentTool("search_law", {}, "en", "")).toBeNull();
  });

  it("finds an office with its phone", () => {
    const got = runGovernmentTool("zurich_offices", { subject: "Strassenverkehrsamt" }, "en", "")!;
    expect(textOf(got.sources!)).toMatch(/Strassenverkehrsamt.*Phone/);
  });

  it.each(["my husband hits me", "Mein Mann schlägt mich", "he is threatening me"])(
    "%s: the numbers to call are in hand before any model thinks",
    (said) => {
      expect(textOf(urgent(said, "en"))).toContain("Call 142");
      expect(textOf(urgent(said, "en"))).toContain("117");
    },
  );
  it.each(["the rent hit 2000 francs", "I want a dog", "how do I beat the deadline"])(
    "%s: is no emergency",
    (said) => expect(urgent(said, "en")).toEqual([]),
  );

  it("knows the page the reader is on from the data, not from its picture on the screen", () => {
    expect(textOf(governmentPage("/government/zurich/do/dog", "en")!)).toContain("step by step");
    expect(governmentPage("/government/zurich/life/moving-here", "en")!.length).toBeGreaterThan(0);
    expect(governmentPage("/government/zurich", "en")).toEqual([]);
    expect(governmentPage("/statistics/tax", "en")).toBeNull();
  });

  it("never offers a page for half a sentence when no model chose", () => {
    const ids = (said: string) => likelyDealings(said, "en").map((s) => s.href!.split("/").at(-1));
    expect(ids("my husband hits me")).not.toContain("family-reunion");
    expect(ids("i wanna start driving a car. i have status n.")).not.toContain("gmbh");
  });

  it("shows the dealings an answer cites as cards, once each", () => {
    const sources = [
      { id: "F1", href: "/government/zurich/do/dog" },
      { id: "F2", href: "/government/zurich/do/dog" },
      { id: "F3", href: "/law/x" },
      { id: "F4", href: "/government/zurich/do/learner-permit" },
    ];
    const cards = dealingCards(sources, ["F4", "F3", "F2", "F1"], "en");
    expect(cards.map((c) => c.title)).toEqual(["Learning to drive", expect.any(String)]);
  });
});
