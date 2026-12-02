import { describe, expect, it, vi } from "vitest";
import { plainHandles, QUIET_MS } from "../law-transport";

describe("citations every model writes its own way", () => {
  it("become [L1] links", () => {
    expect(plainHandles("14 weeks【L1】 and 98 days 【L2】.")).toBe(
      "14 weeks[L1] and 98 days [L2].",
    );
    expect(plainHandles("See [ L3 , L5 ] and [W1].")).toBe("See [L3,L5] and [W1].");
    expect(plainHandles("A list [a] and [1] stay.")).toBe("A list [a] and [1] stay.");
  });
});

describe("a turn whose server goes quiet", () => {
  it("ends with the plain error instead of waiting for ever", async () => {
    const { lawTransport } = await import("../law-transport");
    const { ChatTurnError } = await import("@bitbaum/chatkit/react");
    const quiet = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode('data: {"type":"step","step":"write"}\n\n'));
      },
    });
    const fetchMock = vi.fn().mockResolvedValue(new Response(quiet, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers();
    try {
      const transport = lawTransport(undefined, {
        step: () => "Writing",
        activity: () => "",
        failed: "Solon could not answer just now.",
      });
      const turn = {
        text: "q",
        history: [],
        attachments: [],
        signal: new AbortController().signal,
        update: () => undefined,
      } as never;
      const done = transport(turn).catch((e: unknown) => e);
      await vi.advanceTimersByTimeAsync(QUIET_MS + 1000);
      const error = await done;
      expect(error).toBeInstanceOf(ChatTurnError);
      expect((error as Error).message).toBe("Solon could not answer just now.");
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});
