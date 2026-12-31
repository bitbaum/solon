import { describe, expect, it } from "vitest";
import { certificate, certificateGaps, nameFits, NO_CERTIFICATE } from "../certificate";
import { moveIn, governmentOf } from "../governments";

const filled = {
  name: "Acme, Inc.",
  agent: "Agent Co",
  agentAddress: "1 Main St, Dover, DE 19901",
  shares: "1000",
  par: "0.0001",
  signer: "Ada Li",
  signerAddress: "2 Oak St, San Francisco, CA 94110",
};
const textOf = (p: ReturnType<typeof certificate>) => p.body.map((b) => b.text).join("\n");

describe("Delaware certificates", () => {
  it("writes what 8 Del. C. § 102(a) asks of a certificate of incorporation", () => {
    const paper = certificate("corporation", filled);
    expect(paper.title).toBe("CERTIFICATE OF INCORPORATION");
    expect(textOf(paper)).toBe(
      [
        "FIRST: The name of the corporation is Acme, Inc..",
        "SECOND: The address of the registered office in the State of Delaware is 1 Main St, Dover, DE 19901. The name of the registered agent at that address is Agent Co.",
        "THIRD: The purpose of the corporation is to engage in any lawful act or activity for which corporations may be organized under the General Corporation Law of Delaware.",
        "FOURTH: The total number of shares of stock which the corporation shall have authority to issue is 1000, of one class, each with a par value of $0.0001.",
        "FIFTH: The name and mailing address of the incorporator are Ada Li, 2 Oak St, San Francisco, CA 94110.",
      ].join("\n"),
    );
    expect(textOf(certificate("corporation", { ...filled, par: "" }))).toContain(
      "without par value",
    );
  });

  it("writes only what 6 Del. C. § 18-201(a) asks of a certificate of formation", () => {
    const paper = certificate("llc", { ...filled, name: "Acme LLC" });
    expect(paper.body).toHaveLength(2);
    expect(textOf(paper)).not.toMatch(/share|purpose|Oak St/);
    expect(paper.signatures).toEqual([["Ada Li", "Authorized Person"]]);
  });

  it("knows what is missing and whether the name fits", () => {
    expect(certificateGaps("llc", NO_CERTIFICATE)).toEqual([
      "name",
      "agent",
      "agentAddress",
      "signer",
    ]);
    expect(certificateGaps("corporation", { ...filled, par: "" })).toEqual([]);
    expect(nameFits("corporation", "Acme, Inc.")).toBe(true);
    expect(nameFits("corporation", "Acme")).toBe(false);
    expect(nameFits("llc", "Acme L.L.C.")).toBe(true);
    expect(nameFits("llc", "Acme Inc.")).toBe(false);
  });

  it("is reachable from San Francisco, with the deadline and both tax methods said", () => {
    const move = moveIn(governmentOf("san-francisco")!, "delaware")!;
    const corporation = move.cases.find((c) => c.id === "new-corporation")!;
    const alerts = corporation.alerts.map((a) => a.en).join(" ");
    expect(alerts).toContain("30 days");
    expect(alerts).toMatch(/authorised shares.*assumed par value/);
  });
});
