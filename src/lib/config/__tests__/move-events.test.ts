import { describe, expect, it } from "vitest";
import { moveEventsAt } from "@/lib/config/moves/events";
import { actorSchema, evidenceSchema } from "@/lib/statistics/records";

const CA = "united-states/california";

describe("dated events beside the moves", () => {
  const { events } = moveEventsAt(CA)!;

  it("are in date order, within the years counted, each with who did it and a page", () => {
    const dates = events.map((e) => e.effective);
    expect(dates).toEqual([...dates].sort());
    expect(dates[0]! >= "1991-01-01" && dates.at(-1)! <= "2024-12-31").toBe(true);
    expect(new Set(events.map((e) => e.slug)).size).toBe(events.length);
    for (const e of events) {
      expect(e.evidence.length).toBeGreaterThan(0);
      for (const page of e.evidence) evidenceSchema.parse(page);
      expect(e.actors.length).toBeGreaterThan(0);
      for (const actor of e.actors) actorSchema.parse(actor);
    }
  });

  it("claim no cause", () => {
    for (const e of events)
      expect(`${e.title.en} ${e.summary.en}`).not.toMatch(/because|led to|drove|exodus/i);
  });

  it("are a place's own, by its path: a place without any has none", () => {
    expect(moveEventsAt("united-states/texas")).toBeNull();
  });
});
