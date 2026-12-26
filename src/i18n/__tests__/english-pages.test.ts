/**
 * Which pages still have English typed into them, read from their code and
 * from every component they use. A page that says it is translated and is not
 * (two said so on 2026-12-26) is found here instead of by a reader.
 */
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { ENGLISH_ROUTES } from "@/lib/site-config";

const SAID = /^(title|description|label|placeholder|alt|aria-label|kicker|lead|body|heading)$/;
const isEnglish = (text: string) =>
  /[A-Za-z]{3,} .*[a-z]/.test(text) || (/^[A-Z][a-z]{3,}$/.test(text) && text !== "Solon");

const moduleOf = (from: string, name: string): string | null => {
  const base = name.startsWith("@/")
    ? resolve("src", name.slice(2))
    : name.startsWith(".")
      ? resolve(dirname(from), name)
      : null;
  return base && existsSync(`${base}.tsx`) ? `${base}.tsx` : null;
};

const read = new Map<string, { english: string[]; uses: string[] }>();
function scan(file: string) {
  const known = read.get(file);
  if (known) return known;
  const found = { english: [] as string[], uses: [] as string[] };
  read.set(file, found);
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/\s+/g, " ").trim();
      if (isEnglish(text)) found.english.push(text);
    } else if (
      ts.isJsxAttribute(node) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      SAID.test(node.name.getText()) &&
      /^[A-Z].*[a-z]{2}/.test(node.initializer.text) &&
      node.initializer.text !== "Solon"
    )
      found.english.push(node.initializer.text);
    else if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.importClause?.phaseModifier !== ts.SyntaxKind.TypeKeyword
    ) {
      const used = moduleOf(file, node.moduleSpecifier.text);
      if (used) found.uses.push(used);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function englishOn(page: string): boolean {
  const seen = new Set<string>();
  const next = [resolve(page)];
  while (next.length) {
    const file = next.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const { english, uses } = scan(file);
    if (english.length) return true;
    next.push(...uses);
  }
  return false;
}

describe("pages in English only", () => {
  it("are exactly the ones the site says", () => {
    const root = "src/app/[locale]";
    const english = globSync("src/app/**/page.tsx")
      .filter((f) => f.startsWith(root) && englishOn(f))
      .map((f) => f.slice(root.length, -"/page.tsx".length).replace(/\/\([^)]+\)/g, ""));
    expect(english.sort()).toEqual([...ENGLISH_ROUTES].sort());
  });
});
