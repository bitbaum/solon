import { describe, expect, it } from "vitest";
import { quietGuard } from "../quiet-stream";

const bytes = (s: string) => new TextEncoder().encode(s);

describe("quietGuard", () => {
  it("passes a stream that keeps talking", async () => {
    const source = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes("a"));
        c.enqueue(bytes("b"));
        c.close();
      },
    });
    const text = await new Response(quietGuard(source, 200)).text();
    expect(text).toBe("ab");
  });

  it("errors a stream that goes quiet, so the turn can end", async () => {
    const source = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes("a"));
      },
    });
    await expect(new Response(quietGuard(source, 30)).text()).rejects.toThrow(/quiet/);
  });
});
