import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { CLIENT_NAMESPACES, isShipped, pickMessages } from "../client-messages";

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === "__tests__" || f === "node_modules") return [];
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : [];
  });

describe("the sentences sent to the browser", () => {
  it("cover every namespace a client component reads with useTranslations", () => {
    const missing: string[] = [];
    for (const file of walk(join(__dirname, "../.."))) {
      const src = readFileSync(file, "utf8");
      if (!/^\s*["']use client["']/.test(src)) continue; // a server component is not shipped
      for (const m of src.matchAll(/useTranslations\(\s*(["'`])([^"'`]+)\1\s*\)/g))
        if (!isShipped(m[2]!)) missing.push(`${file}: ${m[2]}`);
      expect(src, file).not.toMatch(/useTranslations\(\s*\)|useMessages\(/);
    }
    expect(missing).toEqual([]);
  });

  it("exist in the catalogue and are much smaller than all of it", () => {
    const picked = pickMessages(en, CLIENT_NAMESPACES);
    for (const n of CLIENT_NAMESPACES) {
      let at: unknown = picked;
      for (const k of n.split(".")) at = (at as Record<string, unknown>)?.[k];
      expect(at, n).toBeDefined();
    }
    expect(JSON.stringify(picked).length).toBeLessThan(JSON.stringify(en).length * 0.6);
  });
});
