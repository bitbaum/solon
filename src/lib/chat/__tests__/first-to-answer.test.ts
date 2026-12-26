import type { Link } from "@bitbaum/ai-kit";
import { describe, expect, it } from "vitest";
import { firstToAnswer } from "../first-to-answer";

const provider = { id: "test", baseUrl: "https://ai.test", keyEnv: "K", models: [] };
const chain = ["one", "two", "three"].map((model) => ({ provider, model }) as unknown as Link);
const said = (text: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content: text } }] }));
const ask = (models: Record<string, (signal: AbortSignal) => Promise<Response>>) => {
  const asked: string[] = [];
  const answer = firstToAnswer(
    {
      chain,
      env: { K: "k", AI_USAGE_DIR: "off" },
      messages: [{ role: "user", content: "hi" }],
      fetchImpl: ((_: string, init: RequestInit) => {
        const { model } = JSON.parse(String(init.body)) as { model: string };
        asked.push(model);
        return models[model]!(init.signal!);
      }) as typeof fetch,
    },
    20,
  );
  return { asked, answer };
};
const silent = (signal: AbortSignal) =>
  new Promise<Response>((_, reject) =>
    signal.addEventListener("abort", () => reject(new Error("cancelled"))),
  );

describe("the first model to answer", () => {
  it("is the only one asked when it is quick", async () => {
    const { asked, answer } = ask({ one: async () => said("quick") });
    expect((await answer).text).toBe("quick");
    expect(asked).toEqual(["one"]);
  });

  it("is the next one when the first says nothing, and the first is cancelled", async () => {
    let cancelled = false;
    const { asked, answer } = ask({
      one: (signal) => {
        signal.addEventListener("abort", () => (cancelled = true));
        return silent(signal);
      },
      two: async () => said("second"),
    });
    expect((await answer).text).toBe("second");
    expect(asked).toEqual(["one", "two"]);
    expect(cancelled).toBe(true);
  });

  it("is asked at once when one refuses, and none answering is an error", async () => {
    const refuse = async () => new Response("no", { status: 500 });
    const { asked, answer } = ask({ one: refuse, two: refuse, three: refuse });
    await expect(answer).rejects.toThrow("No model answered");
    expect(asked).toEqual(["one", "two", "three"]);
  });

  it("does not ask a model again that said its day is used up, and says so at once", async () => {
    const used = async () =>
      new Response(JSON.stringify({ error: { message: "free-models-per-day" } }), {
        status: 429,
        headers: { "retry-after": "3600" },
      });
    await expect(ask({ one: used, two: used, three: used }).answer).rejects.toThrow();
    const again = ask({ one: used, two: used, three: used });
    await expect(again.answer).rejects.toThrow("No model answered");
    expect(again.asked).toEqual([]);
  });

  it("asks a reader's own key whatever ours said", async () => {
    const own = [{ provider: { ...provider, byok: true }, model: "one" }] as unknown as Link[];
    const said1 = await firstToAnswer({
      chain: own,
      env: { K: "k", AI_USAGE_DIR: "off" },
      messages: [{ role: "user", content: "hi" }],
      fetchImpl: (async () => said("mine")) as unknown as typeof fetch,
    });
    expect(said1.text).toBe("mine");
  });
});
