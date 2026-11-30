import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { PASS_COOKIE, answerOf, issue, passScript, validPass } from "../reader-pass";

const env = { AUTH_SECRET: "test-secret" };
const DAY = 86_400_000;
const NOON = Date.UTC(2026, 10, 30, 12);

/** What a browser would do with the small page: run its script and keep the cookie it sets. */
function runScript(script: string, opts: { cookies?: boolean; protocol?: string } = {}) {
  const jar: string[] = [];
  let reloaded = 0;
  const document = {
    get cookie() {
      return jar.join("; ");
    },
    set cookie(value: string) {
      if (opts.cookies !== false) jar.push(value.split(";")[0]!);
      document.last = value;
    },
    last: "",
  };
  const location = {
    protocol: opts.protocol ?? "https:",
    href: "https://solon.example/law",
    replace: () => {
      reloaded++;
    },
  };
  runInNewContext(script, { document, location });
  const kept = jar[0]?.slice(PASS_COOKIE.length + 1);
  return { kept, reloaded, attributes: document.last };
}

describe("a reader's pass", () => {
  it("a browser that runs the small page has a valid pass and loads the page again once", () => {
    const issued = issue(NOON, env);
    const { kept, reloaded, attributes } = runScript(passScript(issued));
    expect(reloaded).toBe(1);
    expect(validPass(kept, NOON, env)).toBe(true);
    expect(attributes).toContain("path=/");
    expect(attributes).toContain("samesite=lax");
    expect(attributes).toContain(";secure");
  });

  it("the script's sum is the server's sum", () => {
    for (const nonce of ["AAAAAAAAAAAA", "x_-9Zq31LmNo", issue(NOON, env).nonce]) {
      const { kept } = runScript(passScript({ nonce, seal: "s" }));
      expect(kept).toBe(`${nonce}.${answerOf(nonce)}.s`);
    }
  });

  it("reading the page is not enough: nonce and seal without the answer are refused", () => {
    const { nonce, seal } = issue(NOON, env);
    expect(validPass(`${nonce}.0.${seal}`, NOON, env)).toBe(false);
    expect(validPass(`${nonce}..${seal}`, NOON, env)).toBe(false);
    expect(validPass(`${nonce}.${answerOf(nonce)}.${seal}`, NOON, env)).toBe(true);
  });

  it("is good today and tomorrow, not after, and not under another secret", () => {
    const { nonce, seal } = issue(NOON, env);
    const pass = `${nonce}.${answerOf(nonce)}.${seal}`;
    expect(validPass(pass, NOON + DAY, env)).toBe(true);
    expect(validPass(pass, NOON + 2 * DAY, env)).toBe(false);
    expect(validPass(pass, NOON, { AUTH_SECRET: "other" })).toBe(false);
  });

  it("refuses anything that is not a pass", () => {
    for (const value of [undefined, "", "a.b", "a.b.c.d", "!!!!!!!!.1.x", "x".repeat(200)])
      expect(validPass(value, NOON, env)).toBe(false);
    // A made-up seal for a real nonce and answer.
    const { nonce } = issue(NOON, env);
    expect(validPass(`${nonce}.${answerOf(nonce)}.AAAAAAAAAAAAAAAAAAAAAA`, NOON, env)).toBe(false);
  });

  it("does not reload for ever where the browser keeps no cookies", () => {
    const { reloaded } = runScript(passScript(issue(NOON, env)), { cookies: false });
    expect(reloaded).toBe(0);
  });

  it("puts nothing a visitor typed into the script", () => {
    const script = passScript(issue(NOON, env));
    expect(script).not.toMatch(/<\/script|<!--/);
  });
});
