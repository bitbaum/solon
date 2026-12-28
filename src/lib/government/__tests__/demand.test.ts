import { describe, expect, it } from "vitest";
import { DEMAND } from "@/lib/config/services/demand";
import { nextFor, wantedIn } from "../demand";
import { eventById, governmentOf, processById } from "../governments";
import { planOf, type Answers } from "../plan";
import { planView } from "../plan-view";

const at = (id: string) => governmentOf(id)!;
const reach = (place: string, id: string) =>
  wantedIn(at(place)).find((w) => w.demand.id === id)!.reach;

describe("the list of what people want", () => {
  it("names only dealings that exist, the most used first", () => {
    expect(DEMAND.flatMap((d) => d.dealings).filter((id) => !processById(id))).toEqual([]);
    expect(DEMAND.map((d) => d.did)).toEqual(DEMAND.map((d) => d.did).sort((a, b) => b - a));
    expect(new Set(DEMAND.map((d) => d.id)).size).toBe(DEMAND.length);
  });

  it("knows how far a place is from what the place has", () => {
    for (const place of ["zurich", "vaduz"]) {
      expect(reach(place, "more time for the tax return")).toBe("guided");
      expect(reach(place, "moving")).toBe("guided");
      expect(reach(place, "birth certificate")).toBe("explained");
    }
    expect(reach("switzerland", "renting a public room")).toBe("missing");
    expect(nextFor(at("zurich")).every((w) => w.reach !== "guided")).toBe(true);
  });

  it("has nothing missing in Zürich", () => {
    expect(wantedIn(at("zurich")).filter((w) => w.reach === "missing")).toEqual([]);
  });
});

describe("a letter with a date on it", () => {
  const TODAY = "2027-01-10";
  const plan = (place: string, event: string, day: string, answers: Answers) =>
    planOf(
      planView(at(place), eventById(at(place), event)!, "en")!.steps,
      { answers, day, done: [] },
      TODAY,
    );
  const by = (...args: Parameters<typeof plan>) =>
    Object.fromEntries(plan(...args).map((p) => [p.step.id, p.by]));

  it("asks for more time before the day on the return", () => {
    expect(by("zurich", "tax-time", "2027-03-31", { what: ["not-ready"] })).toEqual({
      "more-time": "2027-03-31",
      "tax-return": null,
    });
    const [vaduz] = plan("vaduz", "tax-time", "2027-04-24", { what: ["not-ready"] });
    expect(vaduz!.step.letter!.email).toBe("steuern@vaduz.li");
    expect(vaduz!.by).toBe("2027-04-24");
  });
  it("counts 30 days in Zürich and four weeks in Vaduz", () => {
    expect(by("zurich", "landlord-letter", "2027-01-05", { what: ["increase"] })).toEqual({
      "rent-increase": "2027-02-04",
    });
    expect(by("zurich", "landlord-letter", "2027-01-05", { what: ["notice"] })).toEqual({
      reasons: null,
      "rent-notice": "2027-02-04",
    });
    for (const what of ["increase", "notice"])
      expect(Object.values(by("vaduz", "landlord-letter", "2027-01-05", { what: [what] }))).toEqual(
        ["2027-02-02"],
      );
  });
  it("gives the landlord 30 days to answer, then the tenant 30 more", () => {
    const steps = plan("zurich", "landlord-letter", "2027-01-05", { what: ["lower"] });
    const board = steps.find((p) => p.step.id === "no-answer")!;
    expect([board.from, board.by, board.state]).toEqual(["2027-02-05", "2027-03-06", "later"]);
  });
  it("writes to nobody by a name it does not know", () => {
    for (const p of plan("zurich", "landlord-letter", "2027-01-05", {}))
      expect(p.step.letter?.to).toBeUndefined();
  });
});
