import { describe, expect, it } from "vitest";
import { solonSpendSafety } from "../spend";

const verdicts = (env: Record<string, string>) =>
  Object.fromEntries(solonSpendSafety(env).paths.map((p) => [p.id, p.verdict]));

describe("can anything cost the app money", () => {
  it("with nothing set, nothing can, and paid models never can", () => {
    const s = solonSpendSafety({});
    expect(s.safe).toBe(true);
    expect(verdicts({})).toEqual({
      "paid-models": "never",
      chat: "blocked",
      search: "blocked",
      mail: "blocked",
      photos: "blocked",
      "own-key": "never",
    });
  });

  it("even with the paid gate open the app stays safe: it passes no paid link, and its cap is zero", () => {
    const s = solonSpendSafety({
      AI_PAID_DISABLED: "0",
      SOLON_AI_PAID_OK: "1",
      OPENROUTER_API_KEY: "k",
    });
    expect(s.safe).toBe(true);
    expect(s.optedIn).toBe(true);
    expect(s.caps.solon.calls).toBe(0);
  });

  it("the providers' keys depend on the account's plan; their values are never kept", () => {
    const s = solonSpendSafety({ GROQ_API_KEY: "g", TAVILY_API_KEY: "t", RESEND_API_KEY: "r" });
    expect(verdicts({ GROQ_API_KEY: "g", TAVILY_API_KEY: "t", RESEND_API_KEY: "r" })).toMatchObject(
      {
        chat: "account",
        search: "account",
        mail: "account",
        photos: "blocked",
      },
    );
    expect(JSON.stringify(s)).not.toMatch(/"g"|"t"|"r"/);
  });
});
