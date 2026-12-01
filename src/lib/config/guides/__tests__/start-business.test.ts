import { describe, expect, it } from "vitest";
import { BUSINESS_FORMS, FORM_FACTS, OFFICES, stepsFor } from "../start-business";

describe("the start-a-business guide", () => {
  it("gives each form its own steps, and the permit and VAT steps to both", () => {
    const steps = stepsFor("CH-ZH");
    const of = (form: string) =>
      steps.filter((s) => s.forms.includes(form as "sole")).map((s) => s.id);
    expect(of("sole")).toEqual(["permit", "register-sole", "ahv", "vat"]);
    expect(of("gmbh")).toEqual([
      "permit",
      "capital",
      "deed",
      "register-gmbh",
      "ahv-employer",
      "vat",
    ]);
  });

  it("rests every step on the law or an office's page, and every rule on a provision", () => {
    for (const step of stepsFor("CH-ZH")) {
      expect(step.law.length + step.links.length, step.id).toBeGreaterThan(0);
      for (const ref of step.law) expect(ref.article, step.id).toMatch(/^\d+[a-z]?$/);
    }
    for (const form of BUSINESS_FORMS) expect(FORM_FACTS[form].law.length).toBeGreaterThan(0);
  });

  it("states a fee or a time only with the office's page it was read from", () => {
    for (const step of stepsFor("CH-ZH"))
      if (step.cost || step.time) expect(step.source, step.id).toMatch(/^https:\/\//);
  });

  it("links only to official pages over https", () => {
    for (const step of stepsFor("CH-ZH"))
      for (const link of step.links)
        expect(link.url, step.id).toMatch(
          /^https:\/\/(www\.)?(zh\.ch|svazurich\.ch|estv\.admin\.ch|sem\.admin\.ch)\//,
        );
  });

  it("shows the federal steps for a canton whose offices are not gathered yet", () => {
    expect(OFFICES["CH-BE"]).toBeUndefined();
    expect(stepsFor("CH-BE").map((s) => s.id)).toEqual(["permit", "capital", "deed", "vat"]);
  });
});
