import { describe, expect, it } from "vitest";
import { calendar } from "../days";
import { eventById, governmentOf, GOVERNMENTS } from "../governments";
import { nextStep, officePath as pathInFile, readFile, type SavedPlan } from "../my-file";
import { officePath } from "../offices";
import {
  addMonths,
  answered,
  answersFrom,
  askedOf,
  chosen,
  comingDay,
  counted,
  factsOf,
  filled,
  firstOpen,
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

describe("founding a business", () => {
  const view = (place: string) => {
    const g = governmentOf(place)!;
    return planView(g, eventById(g, "starting-a-business")!, "en")!;
  };
  const zurich = view("zurich");
  const form = (answers: Answers, plan = zurich) =>
    chosen(plan.choice, counted(plan, answers))?.option.id;
  const steps = (answers: Answers, plan = zurich) =>
    planOf(plan.steps, { answers: counted(plan, answers), day: DAY_ONE, done: [] }, TODAY).map(
      (p) => p.step.id,
    );
  const DAY_ONE = "2027-06-01";
  const DESK = { what: ["desk"], now: ["none"], who: ["own"], with: ["none"] };

  it.each<[string, Answers, string | undefined]>([
    ["nothing said yet", {}, "sole"],
    ["friends and unsure of the rest", { alone: ["us"], risk: [], money: [] }, "partners"],
    ["alone with little risk", { alone: ["me"], risk: ["small"] }, "sole"],
    ["alone and unsure of everything", { alone: ["me"], risk: [], money: [] }, "sole"],
    ["alone, safe, with money", { alone: ["me"], risk: ["shield"], money: ["cash"] }, "company"],
    ["alone, safe, without money", { alone: ["me"], risk: ["shield"], money: ["no"] }, "sole"],
    ["friends with little risk", { alone: ["us"], risk: ["small"] }, "partners"],
    ["friends without the capital", { alone: ["us"], risk: ["shield"], money: ["no"] }, "partners"],
    ["friends with machines", { alone: ["us"], risk: ["shield"], money: ["things"] }, "company"],
    ["investors", { alone: ["us"], risk: ["shield"], money: ["investors"] }, "ag"],
    ["a holding", { alone: ["firm"] }, "company"],
    ["a holding without money", { alone: ["firm"], money: ["no"] }, "company"],
    ["a club", { what: ["cause"] }, "club"],
    ["the reader's own choice", { alone: ["me"], risk: ["small"], form: ["ag"] }, "ag"],
  ])("tells which form fits: %s", (_, answers, expected) => {
    expect(form(answers)).toBe(expected);
  });

  it("never lets a model choose the form: it follows from the answers", () => {
    for (const { fields } of PLAN_FORMS.filter((f) => f.key.endsWith("starting-a-business")))
      expect(fields.map((f) => f.name)).not.toContain("form");
  });

  it("forgets an answer to a question that no longer applies", () => {
    const changed = { alone: ["me"], risk: ["small"], money: ["investors"] };
    expect(form(changed)).toBe("sole");
    expect(askedOf(zurich, changed)).not.toContain("money");
    expect(askedOf(zurich, { what: ["cause"] })).toEqual(["what", "day"]);
  });

  it("asks one thing after the other, and passes over what is unsure", () => {
    const asked = askedOf(zurich, {});
    expect(firstOpen(asked, { answers: {} })).toBe("what");
    expect(firstOpen(asked, { answers: { what: [] } })).toBe("alone");
    expect(firstOpen(["what", "day"], { answers: { what: ["cause"] }, day: DAY_ONE })).toBeNull();
  });

  it("gives whoever knows nothing the simplest beginning and a short list", () => {
    const passed = Object.fromEntries(zurich.questions.map((q) => [q.id, []]));
    expect(steps(passed)).toEqual([
      "permit",
      "check-trade",
      "sole-business",
      "ahv",
      "cover",
      "books",
      "tax-return",
    ]);
  });

  it("takes a GmbH through papers, bank, notary and register, each in its place", () => {
    const own = steps({ ...DESK, alone: ["us"], risk: ["shield"], money: ["cash"], live: ["yes"] });
    const outside = own.filter((id) => ["papers", "bank", "notary", "register"].includes(id));
    expect(outside).toEqual(["papers", "bank", "notary", "register"]);
    for (const other of ["permit", "sole-business", "signer", "things", "owners-behind", "cover"])
      expect(own).not.toContain(other);
  });

  it("has a way for every other case, never a wall", () => {
    const shield = { ...DESK, alone: ["us"], risk: ["shield"] };
    const things = steps({ ...shield, money: ["things"], live: ["abroad"] });
    expect(things).toEqual(expect.arrayContaining(["things", "signer", "notary"]));
    expect(things).not.toContain("papers");
    const holding = steps({ ...DESK, alone: ["firm"], money: ["cash"], live: ["yes"] });
    expect(holding).toEqual(expect.arrayContaining(["firm-papers", "papers", "owners-behind"]));
    expect(holding).not.toContain("owners");
    expect(steps({ ...shield, money: ["investors"] })).toEqual(
      expect.arrayContaining(["papers-ag", "bank"]),
    );
    expect(steps({ ...DESK, alone: ["us"], risk: ["small"] })).toEqual(
      expect.arrayContaining(["partner-papers", "register-partners", "ahv", "cover"]),
    );
    expect(
      steps({ ...DESK, alone: ["me"], risk: ["small"], now: ["young", "rav", "job"] }),
    ).toEqual(expect.arrayContaining(["young", "rav", "job", "sole-business"]));
    expect(steps({ what: ["cause"] })).toEqual(["association"]);
  });

  it.each([
    ["food", ["restaurant", "food-control"]],
    ["market", ["travelling", "food-control"]],
    ["health", ["health-permit"]],
    ["children", ["children-permit"]],
    ["driving", ["driving-permit"]],
    ["strict", ["strict-permit"]],
    ["build", ["electric"]],
    ["else", ["check-trade"]],
  ])("knows the permit for %s", (what, permits) => {
    const mine = steps({ ...DESK, what: [what], alone: ["me"], risk: ["small"] });
    expect(mine).toEqual(expect.arrayContaining(permits));
  });

  it("sums up cost, time and permit for every form and trade", () => {
    const [trade] = zurich.questions;
    for (const { id } of trade!.options)
      for (const { id: chosenForm } of zurich.choice!.options)
        expect(
          factsOf(zurich.facts, { what: [id], form: [chosenForm] }).length,
          `${id} ${chosenForm}`,
        ).toBe(3);
  });

  it("goes the simple way in Vaduz", () => {
    const vaduz = view("vaduz");
    expect(form({ alone: ["us"] }, vaduz)).toBe("company");
    expect(form({ alone: ["me"], risk: ["small"] }, vaduz)).toBe("sole");
    expect(steps({ alone: ["us"], who: ["own"] }, vaduz)).toContain("found");
  });
});
