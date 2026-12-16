import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { installExploreCap, needsSlot, slots } from "../explore-cap";
import { answerOf, issue, PASS_COOKIE } from "../reader-pass";

const pass = () => {
  const { nonce, seal } = issue();
  return `${PASS_COOKIE}=${nonce}.${answerOf(nonce)}.${seal}`;
};
const OUTSIDE = { "x-forwarded-for": "203.0.113.9" };

describe("which requests hold a place", () => {
  const holds = (url: string, headers: Record<string, string> = OUTSIDE) =>
    needsSlot({ url, headers });

  it("the plain explorer, and a filtered one with a pass", () => {
    expect(holds("/de/places/explore")).toBe(true);
    expect(holds("/places/explore?hl=1", { ...OUTSIDE, cookie: `a=b; ${pass()}` })).toBe(true);
    expect(holds("/places/explore?_rsc=abc")).toBe(true);
  });

  it("not the small page, other pages or the box's own checks", () => {
    expect(holds("/places/explore?hl=1")).toBe(false);
    expect(holds("/de/law")).toBe(false);
    expect(holds("/places/explore", {})).toBe(false);
    expect(holds("/places/explore", { "x-forwarded-for": "127.0.0.1" })).toBe(false);
  });

  it("gives a place back once, however often it is asked", () => {
    const places = slots(1);
    const release = places.take()!;
    expect(places.take()).toBeNull();
    release();
    release();
    expect(places.used()).toBe(0);
  });
});

describe("the cap on a running server", () => {
  const waiting: http.ServerResponse[] = [];
  let server: http.Server;
  let base = "";

  beforeAll(async () => {
    installExploreCap(2);
    server = http.createServer((req, res) => {
      if (req.url?.includes("fail")) {
        res.statusCode = 500;
        res.end("error");
      } else waiting.push(res);
    });
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => {
    server.closeAllConnections();
    server.close();
  });

  const ask = (path = "/de/places/explore?hl=1", signal?: AbortSignal) =>
    fetch(`${base}${path}`, { headers: { ...OUTSIDE, cookie: pass() }, signal });
  const inHand = (n: number) => vi.waitFor(() => expect(waiting).toHaveLength(n));
  const answerAll = () => waiting.splice(0).forEach((res) => res.end("drawn"));

  it("refuses with 503 and Retry-After over the cap, pass or not, and frees places after", async () => {
    const first = [ask(), ask()];
    await inHand(2);
    const third = await ask();
    expect(third.status).toBe(503);
    expect(third.headers.get("Retry-After")).toBe("5");
    expect(third.headers.get("Cache-Control")).toBe("no-store");
    expect(waiting).toHaveLength(2);
    answerAll();
    await Promise.all(first);
    const next = ask();
    await inHand(1);
    answerAll();
    expect((await next).status).toBe(200);
  });

  it("frees the place when the render fails", async () => {
    for (let i = 0; i < 5; i++) expect((await ask("/places/explore?fail=1")).status).toBe(500);
  });

  it("frees an abandoned place, after a short hold", async () => {
    const leave = new AbortController();
    const gone = [ask(undefined, leave.signal), ask(undefined, leave.signal)];
    await inHand(2);
    leave.abort();
    await Promise.allSettled(gone);
    waiting.splice(0);
    expect((await ask()).status).toBe(503);
    await new Promise((done) => setTimeout(done, 3300));
    const next = ask();
    await inHand(1);
    answerAll();
    expect((await next).status).toBe(200);
  }, 10_000);
});
