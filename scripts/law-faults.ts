/**
 * Errors in the text of the law, found without any AI model.
 *
 *   tsx scripts/law-faults.ts li --from <clone of lexifina/liechtenstein-law> [--lean <dir>] [--write]
 *     Reads the structure of Liechtenstein's own law, lists every broken reference, and with
 *     --lean writes the Lean source whose kernel recomputes that list (formal/law/README.md).
 *     Without --write it fails when the list differs from data/law/faults/li.json.
 *
 *   tsx scripts/law-faults.ts ch --federal <faults.json> --cantonal <findings_verified.json>
 *     Takes over what two open projects found in Swiss law (src/lib/config/law/fault-sources.ts).
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readCorpus } from "../src/lib/law/faults/corpus";
import { toLean } from "../src/lib/law/faults/lean";
import { cantonal, federal, liechtenstein } from "../src/lib/law/faults/publish";
import type { LawFault } from "../src/lib/law/faults/types";

const DATA = join(import.meta.dirname, "../data/law/faults");
const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? undefined : args[i + 1];
};
const need = (name: string) => {
  const value = option(name);
  if (!value) throw new Error(`--${name} is needed`);
  return value;
};
const json = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;
const text = (value: unknown) => `${JSON.stringify(value, null, 1)}\n`;

if (args[0] === "li") {
  const corpus = readCorpus(need("from"));
  const { notErrors } = json<{ notErrors: Record<string, string> }>(join(DATA, "li-reviews.json"));
  const held = args.includes("--write") ? null : json<LawFault[]>(join(DATA, "li.json"));
  const { faults, unread } = liechtenstein(
    corpus.references,
    notErrors,
    new Set((held ?? []).map((f) => f.id)),
  );
  const articles = corpus.acts.reduce((n, a) => n + a.articles.size, 0);
  console.log(
    `${corpus.acts.length} acts, ${articles} articles, ${corpus.references.length} references checked, ${corpus.unresolved} left out (their act is not certain), ${faults.length} errors`,
  );
  const lean = option("lean");
  if (lean) {
    mkdirSync(lean, { recursive: true });
    copyFileSync(join(import.meta.dirname, "../formal/law/Law.lean"), join(lean, "Law.lean"));
    for (const [name, source] of toLean(corpus)) writeFileSync(join(lean, name), source);
  }
  if (!held) {
    // Read each of these before committing: what is not an error goes into li-reviews.json.
    for (const line of unread) console.log(`\n${line}`);
    writeFileSync(join(DATA, "li.json"), text(faults));
  } else if (text(held) !== text(faults)) {
    console.error("The errors found differ from data/law/faults/li.json:");
    for (const line of unread) console.error(`  new: ${line}`);
    process.exitCode = 1;
  }
} else if (args[0] === "ch") {
  const faults = [...federal(json(need("federal"))), ...cantonal(json(need("cantonal")))];
  writeFileSync(join(DATA, "ch.json"), text(faults));
  console.log(`${faults.length} errors in Swiss law`);
} else {
  console.error("say which: li or ch");
  process.exitCode = 1;
}
