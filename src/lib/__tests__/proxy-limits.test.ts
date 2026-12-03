import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import proxy from "../../proxy";

const get = (path: string, ip: string, ua = "Mozilla/5.0 Chrome/131") =>
  proxy(
    new NextRequest(`https://solon.test${path}`, {
      headers: { "x-forwarded-for": ip, "user-agent": ua, accept: "text/html" },
    }),
  );

describe("the proxy on heavy routes", () => {
  it("answers 429 with Retry-After to an address that asks for too many law pages", () => {
    const ip = "74.7.241.17";
    const statuses = Array.from({ length: 80 }, () => get("/law/x?at=art_1", ip));
    const refused = statuses.filter((r) => r.status === 429);
    expect(refused.length).toBeGreaterThan(0);
    expect(refused[0]!.headers.get("Retry-After")).toBe("30");
    expect(refused[0]!.headers.get("Cache-Control")).toBe("no-store");
  });

  it("limits the open API and the image optimizer without giving them a language", () => {
    const api = Array.from({ length: 40 }, () =>
      get("/api/v1/law/acts/x?format=md", "203.0.113.5"),
    );
    expect(api.some((r) => r.status === 429)).toBe(true);
    expect(api.find((r) => r.status !== 429)!.headers.get("x-middleware-rewrite")).toBeNull();
    const img = Array.from({ length: 150 }, () => get("/_next/image", "203.0.113.6"));
    expect(img.some((r) => r.status === 429)).toBe(true);
  });

  it("never limits the box's own checks (loopback)", () => {
    for (let i = 0; i < 100; i++) expect(get("/law/x", "127.0.0.1").status).not.toBe(429);
  });

  it("leaves light pages alone", () => {
    for (let i = 0; i < 100; i++) expect(get("/hire", "203.0.113.7").status).not.toBe(429);
  });
});
