import { describe, expect, it } from "vitest";
import { GUIDES, frictionOf, guideFor } from "..";

const ids = (code: string, form: string) => {
  const { guide, region } = guideFor(code)!;
  return guide
    .steps(region)
    .filter((s) => s.forms.includes(form))
    .map((s) => s.id);
};

describe("starting a business, in one shape for every country", () => {
  it("gives each Swiss form its own steps", () => {
    expect(ids("CH-ZH", "sole")).toEqual(["permit", "register-sole", "ahv", "vat"]);
    expect(ids("CH-ZH", "gmbh")).toEqual([
      "permit",
      "capital",
      "deed",
      "register-gmbh",
      "ahv-employer",
      "vat",
    ]);
  });

  it("gives each German form its own steps", () => {
    expect(ids("DE-BE", "sole")).toEqual(["permit", "trade", "tax", "vat"]);
    expect(ids("DE-BE", "gmbh")).toEqual([
      "permit",
      "capital",
      "deed",
      "register",
      "trade-company",
      "tax",
      "vat",
    ]);
    expect(ids("DE-BE", "ug")).toEqual(ids("DE-BE", "gmbh"));
  });

  it("falls back to the national steps where a region's offices are not filled in", () => {
    expect(guideFor("CH-BE")?.region).toBe("CH-BE");
    expect(ids("CH-BE", "sole")).toEqual(["permit", "vat"]);
    expect(guideFor("DE")?.region).toBeNull();
    expect(guideFor("FR")).toBeNull();
    expect(guideFor("<script>")).toBeNull();
  });

  it("rests every step on the law or an office's page, and names who does it", () => {
    for (const g of GUIDES)
      for (const region of [null, ...Object.keys(g.regions)])
        for (const step of g.steps(region)) {
          expect(step.office, `${g.country} ${step.id}`).toBeTruthy();
          expect(step.law.length + step.links.length, `${g.country} ${step.id}`).toBeGreaterThan(0);
          for (const form of step.forms) expect(g.forms.map((f) => f.id)).toContain(form);
        }
  });

  it("states a fee only with the office's page it was read from", () => {
    for (const g of GUIDES)
      for (const region of Object.keys(g.regions))
        for (const step of g.steps(region))
          if (step.fee || step.time)
            expect(step.source, `${g.country} ${step.id}`).toMatch(/^https:\/\//);
  });

  it("links only to official pages over https", () => {
    const official =
      /^https:\/\/(www\.)?(zh\.ch|svazurich\.ch|estv\.admin\.ch|sem\.admin\.ch|service\.berlin\.de|berlin\.de|elster\.de)\//;
    for (const g of GUIDES)
      for (const region of Object.keys(g.regions))
        for (const step of g.steps(region))
          for (const link of step.links)
            expect(link.url, `${g.country} ${step.id}`).toMatch(official);
  });

  it("does not count the permit step, which only some founders take", () => {
    const { guide, region } = guideFor("DE-BE")!;
    expect(frictionOf(guide.steps(region).filter((s) => s.forms.includes("sole"))).steps).toBe(3);
  });

  it("counts steps, offices and fees the same way everywhere", () => {
    const { guide, region } = guideFor("CH-ZH")!;
    const gmbh = frictionOf(guide.steps(region).filter((s) => s.forms.includes("gmbh")));
    expect(gmbh).toMatchObject({
      steps: 5,
      fees: [{ currency: "CHF", amount: 420 }],
      unknownFees: 1,
    });
    const berlin = guideFor("DE-BE")!;
    const sole = frictionOf(
      berlin.guide.steps(berlin.region).filter((s) => s.forms.includes("sole")),
    );
    expect(sole.fees).toEqual([{ currency: "EUR", amount: 26 }]);
  });
});
