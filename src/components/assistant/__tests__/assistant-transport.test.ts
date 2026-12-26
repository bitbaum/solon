import { afterEach, describe, expect, it, vi } from "vitest";
import type { AssistantEvent } from "@/lib/assistant/events";
import { assistantTransport, type AssistantWords } from "../assistant-transport";

const words = {
  step: (s: string) => s,
  tool: (t: string) => t,
  written: "WRITTEN",
  drafting: "DRAFTING",
  failed: "FAILED",
} as unknown as AssistantWords;

const turnOf = async (events: AssistantEvent[]) => {
  const body = events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("");
  vi.stubGlobal("fetch", async () => new Response(body));
  const update = vi.fn();
  const send = assistantTransport(words, "en", { fields: () => ({}), answered: () => {} }, () => ({
    path: "/government/zurich",
    search: "",
  }));
  const turn = { history: [], text: "I got fired", update } as unknown as Parameters<
    typeof send
  >[0];
  const answer = (await send(turn)) as { content: string };
  return { texts: update.mock.calls.map(([live]) => live.text as string), answer };
};
const draft: AssistantEvent = { type: "draft", text: "Register at the RAV." };

describe("an answer as it arrives", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the draft on screen while a model works, then gives its answer alone", async () => {
    const { texts, answer } = await turnOf([
      draft,
      { type: "step", step: "search" },
      { type: "step", step: "write" },
      { type: "done", text: "You have until Monday.", model: null, by: "free", cards: [] },
    ]);
    expect(texts).toHaveLength(3);
    for (const text of texts) expect(text).toBe("Register at the RAV.\n\n*DRAFTING*");
    expect(answer.content).toBe("You have until Monday.");
  });

  it("never leaves the draft as the answer when the turn ends without one", async () => {
    await expect(turnOf([draft])).rejects.toThrow("FAILED");
  });

  it("gives help without a word about the AI", async () => {
    const { answer } = await turnOf([{ type: "help", text: "Call 142.", cards: [] }]);
    expect(answer.content).toBe("Call 142.");
  });
});
