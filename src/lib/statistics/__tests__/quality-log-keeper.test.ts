import { describe, expect, it } from "vitest";
import { logKeeper } from "../quality-log";

describe("the log keeper", () => {
  it("builds once for readers who ask together", async () => {
    const k = logKeeper<string>(2, 1000);
    let builds = 0;
    const build = () => (builds++, Promise.resolve("x"));
    await Promise.all([k.get("en", build, 0), k.get("en", build, 1), k.get("en", build, 2)]);
    expect(builds).toBe(1);
  });

  it("holds at most two languages, the least recently asked for going first", () => {
    const k = logKeeper<string>(2, 1000);
    let builds = 0;
    const build = () => (builds++, Promise.resolve("x"));
    k.get("en", build, 0);
    k.get("de", build, 1);
    k.get("en", build, 2); // en is newest
    k.get("zh", build, 3); // de goes
    expect(k.size()).toBe(2);
    k.get("en", build, 4);
    expect(builds).toBe(3);
    k.get("de", build, 5);
    expect(builds).toBe(4);
  });

  it("drops an expired log before building the new one: never both", async () => {
    const k = logKeeper<string>(2, 1000);
    k.get("en", () => Promise.resolve("old"), 0);
    expect(await k.get("en", () => Promise.resolve("new"), 1000)).toBe("new");
    expect(k.size()).toBe(1);
  });

  it("forgets a failed build, so the next reader tries again", async () => {
    const k = logKeeper<string>(2, 1000);
    await k.get("en", () => Promise.reject(new Error("db")), 0).catch(() => {});
    await Promise.resolve();
    expect(k.size()).toBe(0);
  });
});
