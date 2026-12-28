import { describe, expect, it } from "vitest";
import { dealingsOf, governmentOf, ZURICH } from "@/lib/government/governments";
import { permitsIn } from "@/lib/government/permit-guide";
import {
  dealingCards,
  dealingSources,
  governmentPage,
  governmentTools,
  likelyDealings,
  onlyThePermit,
  runGovernmentTool,
  urgent,
  writtenOut,
} from "../government";

const PROCESSES = dealingsOf(ZURICH);
const textOf = (sources: readonly { text: string }[]) => sources.map((s) => s.text).join("\n");

describe("what the assistant knows of Zürich's authorities", () => {
  it("shows the model every dealing there is, by its name", () => {
    const listed = governmentTools(ZURICH)[0]!.function.description;
    for (const p of PROCESSES) expect(listed).toContain(`${p.id}: ${p.title.en}`);
  });

  it("cuts no dealing: every source fits the length a source may have", () => {
    for (const p of PROCESSES)
      for (const locale of ["en", "de"] as const)
        for (const s of dealingSources(p, locale, ZURICH)) {
          expect(s.text.length, `${p.id}: ${s.text.slice(0, 60)}`).toBeLessThanOrEqual(1200);
          expect(s.href).toBe(`/government/zurich/do/${p.id}`);
        }
  });

  it("answers a learner driver with an N permit: yes, with the paper that proves who they are", () => {
    const asked = "i wanna start driving a car. i have status n.";
    const got = runGovernmentTool("dealings", { ids: ["learner-permit"] }, "en", asked, ZURICH)!;
    const text = textOf(got.sources!);
    expect(text).toContain("also N, F and S");
    expect(text).toContain("1. Take the first-aid course");
  });

  it("gives the rule of the permit the reader named, and only that one", () => {
    const got = runGovernmentTool(
      "dealings",
      { ids: ["gmbh"] },
      "en",
      "I have an N permit",
      ZURICH,
    )!;
    const rules = textOf(got.sources!.filter((s) => s.text.includes("by residence permit")));
    expect(rules).toContain("N, asylum seeker: No.");
    expect(rules).not.toContain("C, settled");
  });

  it("writes every dealing out itself, with the rule of the reader's permit", () => {
    for (const p of PROCESSES) {
      const out = writtenOut(dealingSources(p, "en", ZURICH), "en", [])!;
      expect(out.text).toContain(p.steps[0]!.en);
      const dealings = out.cards.map((c) => c.href).filter((href) => !href.includes("/life/"));
      expect(dealings).toEqual([`/government/zurich/do/${p.id}`]);
    }
    const vote = PROCESSES.find((p) => p.id === "vote")!;
    expect(writtenOut(dealingSources(vote, "en", ZURICH), "en", ["n"])!.text).toContain(
      "**N, asylum seeker:** Voting takes Swiss citizenship.",
    );
    expect(writtenOut([{ href: "/law" }], "en", [])).toBeNull();
  });

  it("knows the permit named in Russian", () => {
    expect(permitsIn("Можно ли мне открыть кафе с разрешением F?")).toEqual(["f"]);
    expect(permitsIn("у меня статус N")).toEqual(["n"]);
  });

  it("knows a sofa, a gun, a petition and a vote", () => {
    const first = (q: string) => likelyDealings(q, "en", ZURICH)[0]?.href?.split("/").at(-1);
    const all = (q: string) =>
      likelyDealings(q, "en", ZURICH).map((s) => s.href?.split("/").at(-1));
    expect(all("I'm moving to Zürich from Berlin next month")).toContain("move-from-abroad");
    expect(first("I want to vote")).toBe("vote");
    expect(all("I want to vote")).not.toContain("paternity");
    expect(first("old sofa")).toBe("bulky-waste");
    expect(first("buy a gun")).toBe("weapon-permit");
    expect(first("petition")).toBe("petition");
    expect(first("I got fired yesterday")).toBe("unemployment");
    expect(first("I lost my passport")).toBe("passport");
  });

  it("reads the ids however a free model writes them, and says when none exists", () => {
    const run = (ids: unknown) => runGovernmentTool("dealings", { ids }, "en", "", ZURICH)!;
    expect(run("dog, rent-increase").summary).toBe("2 dealings read");
    expect(run(["dog", "dog", "nonsense"]).summary).toBe("1 dealings read");
    expect(run(undefined).sources).toEqual([]);
    expect(runGovernmentTool("search_law", {}, "en", "", ZURICH)).toBeNull();
  });

  it("finds an office with its phone", () => {
    const got = runGovernmentTool("offices", { subject: "Strassenverkehrsamt" }, "en", "", ZURICH)!;
    expect(textOf(got.sources!)).toMatch(/Strassenverkehrsamt.*Phone/);
  });

  it.each(["my husband hits me", "Mein Mann schlägt mich", "he is threatening me"])(
    "%s: the numbers to call are in hand before any model thinks",
    (said) => {
      expect(textOf(urgent(said, "en", ZURICH))).toContain("Call 142");
      expect(textOf(urgent(said, "en", ZURICH))).toContain("117");
    },
  );
  it.each(["the rent hit 2000 francs", "I want a dog", "how do I beat the deadline"])(
    "%s: is no emergency",
    (said) => expect(urgent(said, "en", ZURICH)).toEqual([]),
  );

  it("gives each place its own help and its own dealings", () => {
    const li = governmentOf("liechtenstein")!;
    const ch = governmentOf("switzerland")!;
    expect(urgent("I want to die", "en", li)[0]!.href).toBe(
      "/government/liechtenstein/do/li-emergency",
    );
    expect(urgent("my husband hits me", "en", ch)[0]!.href).toBe(
      "/government/switzerland/do/ch-violence",
    );
    const listed = governmentTools(li)[0]!.function.description;
    expect(listed).toContain("li-passport:");
    expect(listed).not.toContain("ch-");
    expect(runGovernmentTool("dealings", { ids: ["dog"] }, "en", "", li)!.sources).toEqual([]);
  });

  it("knows the page the reader is on from the data, not from its picture on the screen", () => {
    expect(textOf(governmentPage("/government/zurich/do/dog", "en")!)).toContain("step by step");
    expect(governmentPage("/government/zurich/life/moving-here", "en")!.length).toBeGreaterThan(0);
    expect(governmentPage("/government/zurich", "en")).toEqual([]);
    expect(governmentPage("/statistics/tax", "en")).toBeNull();
  });

  it("never offers a page for half a sentence when no model chose", () => {
    const ids = (said: string) =>
      likelyDealings(said, "en", ZURICH).map((s) => s.href!.split("/").at(-1));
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

describe("an answer that rests on the permit rule alone", () => {
  const from = (id: string, permit: "f" | "n") =>
    dealingSources(
      PROCESSES.find((p) => p.id === id)!,
      "en",
      ZURICH,
      [permit],
    ).map((s, i) => ({
      ...s,
      id: `F${i + 1}`,
    }));
  const rule = (sources: { id: string; text: string }[]) =>
    sources.find((s) => s.text.includes("by residence permit"))!.id;

  it("is sent back when the café's own licence is left out", () => {
    const sources = from("restaurant", "f");
    expect(onlyThePermit(sources, [rule(sources)])[0]).toContain("[F1]");
    expect(onlyThePermit(sources, [rule(sources), "F1"])).toEqual([]);
  });

  it("stands when the permit rules it out: there is nothing more to do", () => {
    const sources = from("restaurant", "n");
    expect(sources.find((s) => s.id === rule(sources))!.text).toMatch(/: No\./);
    expect(onlyThePermit(sources, [rule(sources)])).toEqual([]);
  });
});
