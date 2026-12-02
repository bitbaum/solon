import { describe, expect, it } from "vitest";
import { isTestProposal } from "../test-data";

describe("test data stays off public pages", () => {
  it("recognises smoke and end-to-end rows by title", () => {
    for (const title of [
      "Governance rail smoke test",
      "Smoke-test vote",
      "E2E proposal 123",
      "[test] something",
      "Test",
      "test policy",
    ])
      expect(isTestProposal({ title }), title).toBe(true);
  });
  it("keeps real proposals", () => {
    for (const title of [
      "Open the treasury to agents",
      "Contest the result",
      "Testimonials policy",
      "Adopt the latest standard",
    ])
      expect(isTestProposal({ title }), title).toBe(false);
  });
});
