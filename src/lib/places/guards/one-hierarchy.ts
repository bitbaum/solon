/**
 * Who sits inside whom, what the levels are called and who is a member of what are Places' to
 * say, once (design: docs/design/2026-12-one-graph.md; docs/design/2026-09-places-and-jurisdictions.md,
 * principle 2). This finds the three ways code outside Places has stated them for itself:
 *
 *  - `levels`: a closed list of words (a union of string types, or an `as const` list) of which
 *    two or more are level keys of country packs: a level list of its own;
 *  - `parent`: a `within` that names one other thing, as a type's field or as a value;
 *  - `members`: a list of five or more countries by ISO 3166-1 code.
 *
 * It has no list of its own: level keys come from the packs the caller passes, countries are
 * recognised by `Intl` (CLDR). What it finds is a question, not a verdict: the caller holds the
 * few that stay, each with its reason (`ONE_HIERARCHY_KEPT`), and fails on any other.
 */
import ts from "typescript";
import type { PlacesConfig } from "@/lib/config/places/schema";

export type HierarchyClaim = "levels" | "parent" | "members";

export interface HierarchyFinding {
  line: number;
  claim: HierarchyClaim;
  what: string;
}

const regions = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const isCountry = (text: string) => /^[A-Z]{2}$/.test(text) && regions.of(text) !== undefined;

/** How many countries a list holds before it reads as a membership. */
export const COUNTRIES_IN_A_MEMBERSHIP = 5;
/** The field that has named a parent, in both layers that had one. */
const PARENT_FIELD = "within";

export const levelKeysOf = (config: Pick<PlacesConfig, "packs">): Set<string> =>
  new Set(config.packs.flatMap((pack) => pack.levels.map((level) => level.key)));

/** The strings of a list, through spreads of lists written in place (`[...["a"], ...["b"]]`). */
function stringsOf(list: ts.ArrayLiteralExpression): string[] | null {
  const out: string[] = [];
  for (const element of list.elements) {
    if (ts.isStringLiteralLike(element)) out.push(element.text);
    else if (ts.isSpreadElement(element) && ts.isArrayLiteralExpression(element.expression)) {
      const inner = stringsOf(element.expression);
      if (!inner) return null;
      out.push(...inner);
    } else return null;
  }
  return out;
}

const isAsConst = (node: ts.Node) =>
  ts.isAsExpression(node) && ts.isTypeReferenceNode(node.type) && node.type.getText() === "const";

/** Cheap: whether a file can hold a finding at all, so most are never parsed. */
export function mayClaim(source: string, levelKeys: ReadonlySet<string>): boolean {
  if (source.includes(PARENT_FIELD)) return true;
  if ((source.match(/["'`][A-Z]{2}["'`]/g) ?? []).length >= COUNTRIES_IN_A_MEMBERSHIP) return true;
  let seen = 0;
  for (const key of levelKeys) {
    if (source.includes(`"${key}"`) && (seen += 1) >= 2) return true;
  }
  return false;
}

export function findHierarchyClaims(
  fileName: string,
  source: string,
  levelKeys: ReadonlySet<string>,
): HierarchyFinding[] {
  if (!mayClaim(source, levelKeys)) return [];
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const findings: HierarchyFinding[] = [];
  const add = (node: ts.Node, claim: HierarchyClaim, what: string) =>
    findings.push({
      line: file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1,
      claim,
      what,
    });
  const levelsAmong = (words: readonly string[]) => [
    ...new Set(words.filter((w) => levelKeys.has(w))),
  ];
  const closedList = (node: ts.Node, words: readonly string[]) => {
    const levels = levelsAmong(words);
    if (levels.length >= 2) add(node, "levels", words.join(" | "));
  };

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isUnionTypeNode(node)) {
      const words = node.types.flatMap((t) =>
        ts.isLiteralTypeNode(t) && ts.isStringLiteralLike(t.literal) ? [t.literal.text] : [],
      );
      closedList(node, words);
    }
    if (ts.isArrayLiteralExpression(node)) {
      const words = stringsOf(node);
      if (words) {
        if (isAsConst(node.parent)) closedList(node, words);
        const countries = new Set(words.filter(isCountry));
        if (countries.size >= COUNTRIES_IN_A_MEMBERSHIP) {
          add(node, "members", `${countries.size} countries: ${[...countries].join(", ")}`);
          // The lists spread inside it are the same finding.
          return;
        }
      }
    }
    if (
      (ts.isPropertySignature(node) || ts.isPropertyDeclaration(node)) &&
      node.name.getText(file) === PARENT_FIELD &&
      node.type?.kind === ts.SyntaxKind.StringKeyword
    ) {
      add(node, "parent", `${PARENT_FIELD}: string`);
    }
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === PARENT_FIELD &&
      ts.isStringLiteralLike(node.initializer)
    ) {
      add(node, "parent", `${PARENT_FIELD}: "${node.initializer.text}"`);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return findings;
}
