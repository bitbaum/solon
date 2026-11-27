import { describe, expect, it } from "vitest";
import { FEDERAL_VOTES } from "@/lib/config/places/federal-votes";
import { eventBodySchema } from "@/lib/statistics/records";
import { STATISTIC_RECORDS } from "../records";
import {
  eventSlugOfFederalVote,
  federalVoteOfEvent,
  seriesOf,
  SWISS_VOTES,
  swissVoteEvent,
  swissVoteSlug,
  type SwissVote,
} from "../events-swissvotes";

const vote = (anr: string): SwissVote => SWISS_VOTES.find((v) => v.anr === anr)!;
const body = (anr: string) => eventBodySchema.parse(swissVoteEvent(vote(anr)).body);

describe("federal votes as law events", () => {
  it("holds every decided federal vote once, under one slug", () => {
    expect(SWISS_VOTES.length).toBeGreaterThan(700);
    expect(SWISS_VOTES[0]!.date).toBe("1848-09-12");
    const slugs = STATISTIC_RECORDS.flatMap((r) => (r.kind === "event" ? [r.body.slug] : []));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const v of SWISS_VOTES) expect(slugs, v.anr).toContain(swissVoteSlug(v.anr));
  });

  it("keeps a vote written up by hand under that record, not a second one", () => {
    expect(swissVoteSlug("554")).toBe("ch-weapons-initiative-2011");
    expect(STATISTIC_RECORDS.some((r) => r.key === "event:ch:federal-vote:554")).toBe(false);
    expect(swissVoteSlug("682.1")).toBe("ch-federal-vote-682-1");
  });

  it("links every proposal Solon holds commune by commune to its event, and back", () => {
    for (const v of FEDERAL_VOTES.filter((f) => f.counted)) {
      const slug = eventSlugOfFederalVote(v.id);
      expect(slug, v.id).not.toBeNull();
      expect(federalVoteOfEvent(slug!)).toBe(v.id);
    }
    expect(eventSlugOfFederalVote("0")).toBeNull();
    expect(federalVoteOfEvent("ee-income-tax-22-percent-2023")).toBeNull();
  });

  it("agrees with the FSO on the result of every proposal both hold", () => {
    const fso = new Map(FEDERAL_VOTES.map((f) => [f.id, f]));
    for (const v of SWISS_VOTES.filter((s) => s.fso)) {
      const f = fso.get(v.fso!)!;
      expect(Math.abs(f.yesPercent! - v.yes), v.anr).toBeLessThan(0.1);
      if (f.cantons) expect(v.cantons, v.anr).toEqual([f.cantons.yes, f.cantons.no]);
      if (v.form !== 5) expect(v.result === 1, v.anr).toBe(f.accepted);
    }
  });

  it("states a rejected initiative from the dataset's counts and says no law changed", () => {
    const b = body("683");
    expect(b.category).toBe("referendum");
    expect(b.on).toBe("2026-03-08");
    expect(b.effective).toBeUndefined();
    expect(b.summary.en).toContain("voted on a popular initiative: “");
    expect(b.summary.en).toContain("38.05% of voters said yes, and 0 of 23 cantonal votes.");
    expect(b.summary.en).toContain("It was rejected.");
    expect(b.summary.en).toContain("No law changed.");
    const people = b.votes.at(-1)!;
    expect(people.outcome).toBe("rejected");
    expect(people.forPercent).toBe(38.05);
    expect(b.votes.map((v) => v.body.en)).toEqual([
      "National Council",
      "Council of States",
      "People and cantons",
    ]);
    expect(b.actors.some((a) => a.role === "initiator")).toBe(true);
    expect(b.actors.find((a) => a.name === "Federal Council")?.role).toBe("recommends_no");
  });

  it("counts only the people on an optional referendum, and half-cantons as halves", () => {
    const act = body("685");
    expect(act.summary.en).toContain("only the majority of the people counted");
    expect(act.summary.en).toContain("It was accepted.");
    expect(act.votes.at(-1)!.body.en).toBe("People");
    expect(vote("554").cantons).toEqual([5.5, 17.5]);
    expect(vote("687").cantons).toEqual([17.5, 5.5]);
  });

  it("reads a deciding question as a preference, with no recommendation to say yes or no", () => {
    const b = body("682.3");
    expect(b.summary.en).toContain("37.37% of voters preferred the initiative");
    expect(b.summary.en).toContain("The answer did not matter");
    expect(b.votes).toHaveLength(1);
    expect(b.actors.every((a) => a.role === "initiator")).toBe(true);
  });

  it("dates the change only where it began on or after the vote", () => {
    for (const v of SWISS_VOTES) {
      const b = swissVoteEvent(v).body as { effective?: string; on: string };
      if (b.effective) expect(b.effective >= b.on, v.anr).toBe(true);
    }
    const urgent = SWISS_VOTES.find((v) => v.result === 1 && v.inForce && v.inForce < v.date)!;
    expect(swissVoteEvent(urgent).body).not.toHaveProperty("effective");
    expect(body(urgent.anr).summary.en).toContain("before the vote");
  });

  it("charts a vote by its policy area, at most three series, and says how they were chosen", () => {
    const on = (domains: string[], date = "2020-01-01") => seriesOf({ domains, date });
    expect(on(["10.2.1"])).toEqual(["budget.gg.expenditure.gf10", "budget.gg.revenue.d61rec"]);
    expect(on(["1.6.5", "3.2.1", "6.1.3"])).toHaveLength(3);
    expect(on(["1.6.2"])).toEqual([]);
    expect(on(["2.2.2"])).toEqual([]);
    expect(on(["6"])).toEqual(["budget.gg.revenue.total", "budget.gg.expenditure.total"]);
    // A vote before the series begin charts nothing, so its page promises no line.
    expect(on(["10.2.1"], "1947-07-06")).toEqual([]);
    expect(body("1").caveat).toBeUndefined();
    const charted = SWISS_VOTES.find((v) => v.result === 0 && seriesOf(v).length > 0)!;
    expect(body(charted.anr).caveat!.en).toContain("did not become law");
    const none = SWISS_VOTES.find((v) => seriesOf(v).length === 0)!;
    expect(body(none.anr).caveat).toBeUndefined();
    expect(swissVoteEvent(none).metric).toBeNull();
  });

  it("cites the vote's page for a reader and its row of the dataset for a program", () => {
    const [page, dataset] = body("682.1").evidence;
    expect(page!.url).toBe("https://swissvotes.ch/vote/682.10");
    expect(page!.unchecked).toBe(true);
    expect(dataset!.expect).toEqual(["682.1;08.03.2026;"]);
    expect(body("1").evidence[0]!.url).toBe("https://swissvotes.ch/vote/1.00");
    expect(body("1").effective).toBeUndefined();
    // A line of the page names the vote's page once, not both sources under every party.
    expect(body("683").actors[0]!.evidence).toHaveLength(1);
  });
});
