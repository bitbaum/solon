import { describe, expect, it } from "vitest";
import { z } from "zod";
import { chainFor, freeModels, modelChoiceFields } from "../model-choice";

// A deployment with one free vendor keyed: enough for a chain to exist.
const env = { GROQ_API_KEY: "gsk_OURS_EXAMPLE_NOT_REAL" };
const own = { vendor: "openai", key: "sk-EXAMPLE-NOT-REAL-0000", model: "gpt-strong" };
const Body = z.object({ ...modelChoiceFields });

describe("which model answers a reader", () => {
  it("answers with Solon's free models when the request carries nothing", () => {
    const chosen = chainFor({}, env);
    expect(chosen.by).toBe("free");
    expect(chosen.chain.length).toBeGreaterThan(0);
    expect(chosen.chain.every((link) => !link.provider.paid)).toBe(true);
  });

  it("answers with the reader's own key alone, and keeps it out of the deployment's env", () => {
    const chosen = chainFor({ own }, env);
    expect(chosen.by).toBe("own");
    expect(chosen.chain.map((link) => link.model)).toEqual(["gpt-strong"]);
    expect(Object.values(chosen.env)).toContain(own.key);
    expect(Object.values(env)).not.toContain(own.key);
  });

  it("ignores a key for a vendor that is not on the list", () => {
    expect(chainFor({ own: { ...own, vendor: "http://10.0.0.1" } }, env).by).toBe("free");
  });

  it("asks the reader's picked free model first and keeps the rest behind it", () => {
    const models = freeModels(env);
    expect(models.length).toBeGreaterThan(1);
    const picked = models.at(-1)!;
    const chain = chainFor({ prefer: picked }, env).chain;
    expect(chain[0]!.model).toBe(picked);
    expect(chain.length).toBe(chainFor({}, env).chain.length);
  });

  it("ignores a pick this deployment does not run", () => {
    expect(chainFor({ prefer: "somebody/else" }, env).chain).toEqual(chainFor({}, env).chain);
  });

  it("refuses an oversized key before it is read", () => {
    expect(Body.safeParse({ own: { ...own, key: "s".repeat(401) } }).success).toBe(false);
    expect(Body.safeParse({ own }).success).toBe(true);
    expect(Body.safeParse({}).success).toBe(true);
  });
});
