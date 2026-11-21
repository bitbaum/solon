import { describe, expect, it } from "vitest";
import type { ProvisionHit } from "../../search";
import type { Completer, Plan } from "../plan";
import {
  classifySurvey,
  isSurvey,
  namesSubject,
  PER_CALL,
  subjectScore,
  surveyBrief,
  surveyMessages,
  SURVEY_AUTHORITIES,
} from "../survey";

const plan: Plan = {
  question: "Where can I legally keep a fox?",
  authorities: [],
  terms: [],
  groups: [
    ["Fuchs", "Füchse", "Wildtier"],
    ["Haltung", "halten", "Bewilligung"],
  ],
  acts: ["Tierschutzverordnung"],
  language: "English",
};

const hit = (authority: string, heading: string, text: string): ProvisionHit => ({
  actId: `${authority}-act`,
  authority,
  title: "Act",
  systematicNumber: null,
  path: "art_1",
  heading,
  lang: "de",
  excerpt: "",
  text,
  inForceFrom: "2020-01-01",
  dateBasis: "publisher",
  sourceUrl: null,
  contentSha256: "x",
  rank: 1,
});

const reply =
  (json: unknown): Completer =>
  async () => ({ text: JSON.stringify(json) });

describe("a question about where", () => {
  it("is a survey when it asks where and names no place", () => {
    expect(isSurvey(plan, [])).toBe(true);
    expect(isSurvey({ ...plan, question: "Wo darf ich einen Fuchs halten?" }, [])).toBe(true);
    expect(isSurvey(plan, ["zh"])).toBe(false);
    expect(isSurvey({ ...plan, question: "May I keep a fox in Zürich?" }, [])).toBe(false);
    expect(isSurvey({ ...plan, question: "Is a fox allowed?", survey: true }, [])).toBe(true);
  });

  it("keeps a provision only if it names the thing asked about", () => {
    expect(namesSubject(hit("ch", "Art. 89 Wildtiere", "Wer Füchse hält …"), plan.groups[0]!)).toBe(
      true,
    );
    expect(
      namesSubject(hit("de", "§ 1 Haftung", "Beschränkung der Haftung"), plan.groups[0]!),
    ).toBe(false);
  });

  it("asks every canton, the Confederation and each country Solon reads, never a union", () => {
    expect(SURVEY_AUTHORITIES).toEqual(expect.arrayContaining(["ch", "zh", "ge", "li", "de"]));
    expect(SURVEY_AUTHORITIES).not.toContain("eu");
  });
});

describe("each place's verdict", () => {
  const found = new Map([
    ["ch", [hit("ch", "Art. 89 Privates Halten von Wildtieren", "Füchse: Bewilligung")]],
    ["de", [hit("de", "§ 3 Wildtiere", "Fuchs")]],
  ]);

  it("cites only its own provisions, and a canton without its own rule takes the federal one", async () => {
    const survey = await classifySurvey(
      reply({
        places: [
          { authority: "ch", verdict: "permit", why: "A permit is needed.", cite: ["L1"] },
          // A handle from another place is not this place's evidence: dropped, so not a verdict.
          { authority: "de", verdict: "allowed", why: "", cite: ["L1"] },
          { authority: "zz", verdict: "allowed", cite: ["L1"] },
        ],
      }),
      plan,
      found,
      ["ch", "zh", "de", "at"],
    );
    const by = Object.fromEntries(survey.places.map((p) => [p.authority, p]));
    expect(by.ch).toMatchObject({ verdict: "permit", cite: ["L1"], feature: "countries:756" });
    expect(by.zh).toMatchObject({ verdict: "permit", cite: ["L1"], from: "ch" });
    expect(by.de).toMatchObject({ verdict: "unclear", cite: ["L2"] });
    expect(by.at).toMatchObject({ verdict: "none", cite: [] });
    expect(survey.hits).toHaveLength(2);
    expect(surveyBrief(survey)).toContain("Nothing found in the law Solon holds for: Austria");
  });

  it("says what was found when the model cannot be asked, never a verdict", async () => {
    const failing: Completer = async () => {
      throw new Error("down");
    };
    const survey = await classifySurvey(failing, plan, found, ["ch", "de"]);
    expect(survey.places.map((p) => p.verdict)).toEqual(["unclear", "unclear"]);
  });
});

describe("a survey answered in time, and the federal rule where a canton's own is silent", () => {
  it("prefers a provision naming the animal over one naming wild animals", () => {
    expect(subjectScore(hit("ch", "Art. 89", "Füchse halten"), plan.groups[0]!)).toBe(2);
    expect(subjectScore(hit("ch", "Art. 85", "Wildtiere halten"), plan.groups[0]!)).toBe(1);
  });

  it("asks a few places per call, and a canton whose own text does not settle it takes the Confederation's", async () => {
    const keys = ["ch", "zh", "be", "lu", "ur", "sz", "ow", "nw"];
    const found = new Map(keys.map((k) => [k, [hit(k, "Wildtiere", "Fuchs")]]));
    let calls = 0;
    const ask: Completer = async (options) => {
      calls += 1;
      const content = options.messages?.at(-1)?.content;
      const text = typeof content === "string" ? content : "";
      const asked = [...text.matchAll(/PLACE (\w+)/g)].map((m) => m[1]);
      return {
        text: JSON.stringify({
          places: asked.map((a) => ({
            authority: a,
            verdict: a === "ch" ? "permit" : a === "zh" ? "forbidden" : "unclear",
            cite: [`L${keys.indexOf(a!) + 1}`],
          })),
        }),
      };
    };
    const survey = await classifySurvey(ask, plan, found, keys);
    expect(calls).toBe(Math.ceil(keys.length / PER_CALL));
    const by = Object.fromEntries(survey.places.map((p) => [p.authority, p]));
    expect(by.zh).toMatchObject({ verdict: "forbidden" });
    expect(by.be).toMatchObject({ verdict: "permit", from: "ch", cite: ["L1"] });
    // The answer reads only the provisions verdicts rest on, not every one found.
    const system = surveyMessages([{ role: "user", content: plan.question }], plan, survey)[0]!
      .content;
    expect(system).toContain("[L1]");
    expect(system).not.toContain("[L3] ");
  });
});
