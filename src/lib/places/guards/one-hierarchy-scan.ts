/**
 * Runs the one-hierarchy guard over the repository's files: what the script
 * (`pnpm run check:places-literals`) and the test share. Node only.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { findHierarchyClaims, type HierarchyClaim, type HierarchyFinding } from "./one-hierarchy";

const SKIP_DIRS = new Set(["__tests__", "fixtures", "node_modules"]);

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (!SKIP_DIRS.has(entry)) yield* sourceFiles(path);
    } else if (/\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry)) {
      yield path;
    }
  }
}

export interface ScannedClaim extends HierarchyFinding {
  file: string;
}

export interface OneHierarchyReport {
  files: number;
  /** Statements no row keeps. */
  problems: ScannedClaim[];
  /** Rows that keep nothing any more: delete them. */
  stale: { file: string; claim: HierarchyClaim }[];
}

export function scanOneHierarchy(input: {
  cwd: string;
  roots: readonly string[];
  /** Directories of Places itself, where these facts belong. */
  places: readonly string[];
  kept: readonly { file: string; claim: HierarchyClaim }[];
  levelKeys: ReadonlySet<string>;
}): OneHierarchyReport {
  const id = (file: string, claim: HierarchyClaim) => `${file} ${claim}`;
  const kept = new Set(input.kept.map((k) => id(k.file, k.claim)));
  const used = new Set<string>();
  const problems: ScannedClaim[] = [];
  let files = 0;
  for (const root of input.roots) {
    for (const path of sourceFiles(join(input.cwd, root))) {
      const file = relative(input.cwd, path).split(sep).join("/");
      if (input.places.some((dir) => file.startsWith(`${dir}/`))) continue;
      files += 1;
      for (const finding of findHierarchyClaims(
        path,
        readFileSync(path, "utf8"),
        input.levelKeys,
      )) {
        if (kept.has(id(file, finding.claim))) used.add(id(file, finding.claim));
        else problems.push({ file, ...finding });
      }
    }
  }
  return {
    files,
    problems,
    stale: input.kept.filter((k) => !used.has(id(k.file, k.claim))),
  };
}
