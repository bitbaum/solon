import { describe, expect, it } from "vitest";
import { calendar } from "../days";
import { eventById, governmentOf, GOVERNMENTS } from "../governments";
import { nextStep, officePath as pathInFile, readFile, type SavedPlan } from "../my-file";
import { officePath } from "../offices";
import {
  addMonths,
  answered,
  answersFrom,
  comingDay,
  filled,
  isFor,
  nextOf,
  planOf,
  type Answers,
} from "../plan";
import { PLAN_FORMS, planView } from "../plan-view";

const moving = (place: string, locale = "en") => {
  const g = governmentOf(place)!;
  return planView(g, eventById(g, "moving-here")!, locale)!;
};
const TODAY = "2027-01-10";
const DAY = "2027-03-01";
const plan = (
  place: string,
  answers: Answers,
  day: string | undefined = DAY,
  done: string[] = [],
) => planOf(moving(place).steps, { answers, day, done }, TODAY);
const ids = (place: string, answers: Answers) => plan(place, answers).map((p) => p.step.id);
const find = (place: string, answers: Answers, id: string) =>
  plan(place, answers).find((p) => p.step.id === id)!;

describe("a person's own plan", () => {
  it("takes a founder through the bank, the notary and the register, each in its place", () => {
    const steps = (place: string, answers: Answers) => {
      const g = governmentOf(place)!;
      const view = planView(g, eventById(g, "starting-a-business")!, "en")!;
      return planOf(view.steps, { answers, day: DAY, done: [] }, TODAY).map((p) => p.step.id);
    };
    const company = steps("zurich", { form: ["company"], who: ["own"], with: ["none"] });
    const outside = company.filter((id) => ["papers", "bank", "notary", "register"].includes(id));
    expect(outside).toEqual(["papers", "bank", "notary", "register"]);
    expect(company).not.toContain("permit");
    expect(company).not.toContain("sole-business");
    const alone = steps("zurich", { form: ["sole"], who: ["other"], with: ["sales"] });
    expect(alone).toEqual(expect.arrayContaining(["permit", "sole-business", "ahv", "vat"]));
    expect(alone).not.toContain("notary");
    expect(steps("vaduz", { form: ["company"], who: ["own"] })).toContain("found");
  });

  it("counts days and months from the reader's day", () => {
    expect(addMonths("2027-03-01", -3)).toBe("2026-12-01");
    expect(addMonths("2027-05-31", -3)).toBe("2027-02-28");
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
    expect(addMonths("2027-01-31", 12)).toBe("2028-01-31");
    expect(find("zurich", { from: ["abroad"] }, "tax-return").by).toBe("2028-03-31");
  });

  it("rules a step out only by an answer", () => {
    const step = { if: { from: ["here"], with: ["dog"] } };
    expect(isFor(step, {})).toBe(true);
    expect(isFor(step, { from: ["here"] })).toBe(true);
    expect(isFor(step, { from: ["here"], with: [] })).toBe(true);
    expect(isFor(step, { from: ["here"], with: ["none"] })).toBe(false);
    expect(isFor(step, { from: ["abroad"], with: ["dog"] })).toBe(false);
  });

  it("moves within Zürich with a dog and a lease to end", () => {
    const answers = { from: ["here"], who: ["own"], with: ["dog"], lease: ["open"] };
    expect(ids("zurich", answers)).toEqual([
      "lease",
      "electricity",
      "others",
      "handover",
      "dog",
      "move-within",
    ]);
    const lease = find("zurich", answers, "lease");
    expect([lease.by, lease.state]).toEqual(["2026-12-01", "late"]);
    expect(find("zurich", answers, "electricity").by).toBe("2027-02-19");
    const report = find("zurich", answers, "move-within");
    expect([report.from, report.by, report.state]).toEqual(["2027-01-30", "2027-03-15", "later"]);
    expect(find("zurich", answers, "dog").by).toBe("2027-03-11");
  });

  it("moves to Vaduz from abroad, by Liechtenstein's own terms", () => {
    const foreign = { from: ["abroad"], who: ["free"], with: ["none"], lease: ["ended"] };
    expect(find("vaduz", foreign, "register").by).toBe("2027-03-09");
    expect(ids("vaduz", foreign)).toContain("li-residence");
    expect(ids("vaduz", foreign)).not.toContain("register-citizen");
    const citizen = { ...foreign, who: ["own"] };
    expect(ids("vaduz", citizen)).toContain("register-citizen");
    expect(ids("vaduz", citizen)).not.toContain("li-residence");
    expect(find("vaduz", { from: ["away"] }, "deregister").by).toBe("2027-02-21");
  });

  it("shows every step, undated, to who has said nothing", () => {
    for (const place of ["zurich", "vaduz"]) {
      const { steps } = moving(place);
      const open = planOf(steps, { answers: {}, done: [] }, TODAY);
      expect(open.map((p) => p.step.id)).toEqual(steps.map((s) => s.id));
      expect(new Set(open.map((p) => p.state))).toEqual(new Set(["open"]));
    }
  });

  it("calls nothing overdue, or next, that an answer could still rule out", () => {
    const unsaid = plan("zurich", { from: ["here"] });
    const lease = unsaid.find((p) => p.step.id === "lease")!;
    expect([lease.by, lease.sure, lease.state]).toEqual(["2026-12-01", false, "now"]);
    expect(nextOf(unsaid)?.step.id).toBe("electricity");
    expect(nextOf(plan("zurich", { from: ["here"], lease: ["open"] }))?.step.id).toBe("lease");
  });

  it("tells the model what every answer means, not only its name", () => {
    for (const { key, fields } of PLAN_FORMS)
      for (const { name, options, hint } of fields)
        for (const o of options ?? []) expect(hint, `${key} ${name}`).toContain(`${o.value}: `);
    const vaduz = PLAN_FORMS.find((f) => f.key === "vaduz/moving-here")!;
    expect(vaduz.fields.find((f) => f.name === "from")!.hint).toContain("Feldkirch");
  });

  it("takes one answer, or several, and none of them", () => {
    const one = { id: "from", several: false };
    const many = { id: "with", several: true };
    expect(answered(one, "abroad", { from: ["here"] })).toEqual({ from: ["abroad"] });
    expect(answered(one, "here", { from: ["here"] })).toEqual({ from: [] });
    expect(answered(many, "car", { with: ["dog"] })).toEqual({ with: ["dog", "car"] });
    expect(answered(many, "none", { with: ["dog"] })).toEqual({ with: ["none"] });
    expect(answered(many, "dog", { with: ["none"] })).toEqual({ with: ["dog"] });
  });

  it("lets a model answer only with the options there are", () => {
    const { questions } = moving("zurich");
    expect(
      answersFrom(questions, { from: "here", who: "martian", with: ["dog", "cow"], day: DAY }),
    ).toEqual({ from: ["here"], with: ["dog"] });
    expect(new Set(PLAN_FORMS.map((f) => f.key)).size).toBe(PLAN_FORMS.length);
    // Who someone is and where they live is never asked of a model.
    for (const f of PLAN_FORMS)
      expect(f.fields.every((x) => ["date", "select", "multiselect"].includes(x.type))).toBe(true);
  });

  it("takes a day named without a year for the coming one, unless it was just now", () => {
    expect(comingDay("2026-04-01", "2026-12-28")).toBe("2027-04-01");
    expect(comingDay("2023-04-01", "2026-12-28")).toBe("2027-04-01");
    expect(comingDay("2026-12-01", "2026-12-28")).toBe("2026-12-01");
    expect(comingDay("2027-03-01", "2026-12-28")).toBe("2027-03-01");
    // A letter that came is behind us: "20 December" said in January was last month.
    expect(comingDay("2027-12-20", "2027-01-10", true)).toBe("2026-12-20");
    expect(comingDay("2027-01-12", "2027-01-10", true)).toBe("2027-01-12");
  });

  it("leaves a gap in a letter where something is not known", () => {
    expect(filled("{old} bis {day}", { old: " ", day: "1. März 2027" })).toBe("… bis 1. März 2027");
  });
});

describe("a plan in the reader's file", () => {
  const saved: SavedPlan = {
    key: "vaduz/moving-here",
    title: "Moving house: Vaduz",
    href: "/government/vaduz/life/moving-here",
    day: DAY,
    answers: { from: ["here"] },
    done: ["lease"],
    steps: [
      { id: "lease", title: "End the lease", by: "2026-12-01" },
      { id: "register", title: "Register" },
    ],
  };
  it("is read back whole, and what is not ours is left out", () => {
    expect(readFile(JSON.stringify({ plans: [saved] })).plans).toEqual([saved]);
    expect(nextStep(saved)?.id).toBe("register");
    const odd = [null, 3, { ...saved, href: "https://example.com" }, { key: "x" }];
    expect(readFile(JSON.stringify({ plans: odd })).plans).toEqual([]);
    expect(readFile(JSON.stringify({ plans: [{ ...saved, day: "soon" }] })).plans[0]!.day).toBe(
      undefined,
    );
  });

  it("finds an office's page as the register does", () => {
    for (const { slug } of [...GOVERNMENTS.flatMap((g) => g.offices ?? []), { slug: "schulamt" }])
      expect(pathInFile(slug)).toBe(officePath(slug));
  });

  it("puts every date in one calendar", () => {
    const text = calendar(
      [
        { id: "a", day: DAY, summary: "One; two", description: "x\ny" },
        { id: "b", day: "2027-12-31", summary: "Three", description: "" },
      ],
      TODAY,
    );
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(text).toContain("DTSTART;VALUE=DATE:20270301\r\nDTEND;VALUE=DATE:20270302");
    expect(text).toContain("DTEND;VALUE=DATE:20280101");
    expect(text).toContain("SUMMARY:One\\; two\r\nDESCRIPTION:x\\ny");
  });
});
