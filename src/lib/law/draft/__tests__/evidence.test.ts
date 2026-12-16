import { describe, expect, it } from "vitest";
import { classifyEvidence, safeHttpsUrl } from "../evidence";

describe("classifyEvidence", () => {
  it.each([
    ["https://nerd.orangecat.ch/example", "nerd"],
    ["https://diplodoctor.orangecat.ch/example", "diplodoctor"],
    ["https://a.bfs.admin.ch/x", "official"],
    ["https://statistik.zh.ch/x", "official"],
    ["https://WWW.WHO.INT./x", "official"],
    ["https://ec.europa.eu:8443/eurostat", "official"],
    ["https://bfs.admin.ch.evil.com/x", "other"],
    ["https://evilbfs-admin.ch/x", "other"],
    ["https://evilzh.ch/x", "other"],
    ["https://orangecat.ch/x", "other"],
    // A Cyrillic "а" in "admin": punycode, so never equal.
    ["https://аdmin.ch/x", "other"],
  ])("%s is %s", (url, kind) => {
    expect(classifyEvidence(url).kind).toBe(kind);
  });

  it("shows the host of every link", () => {
    expect(classifyEvidence("https://bfs.admin.ch.evil.com/x").host).toBe("bfs.admin.ch.evil.com");
  });
});

describe("safeHttpsUrl", () => {
  it("refuses everything that is not a plain https link", () => {
    for (const bad of [
      "http://admin.ch",
      "javascript:alert(1)",
      "data:text/html,x",
      "https://admin.ch@evil.com/",
      "admin.ch",
      "",
    ])
      expect(safeHttpsUrl(bad)).toBeNull();
  });
});
