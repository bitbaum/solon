/**
 * `pnpm run check:messages`: langkit's check of every message as ICU, with
 * the pending namespaces of each language (src/i18n/pending.ts), the same
 * ones the parity test leaves out. langkit's command line takes one list for
 * every language; `Amend` is pending in some languages only.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkMessages, formatProblems } from "@bitbaum/langkit/check";
import { pendingFor } from "@/i18n/pending";
import { toLocale } from "@/i18n/routing";

const dir = "messages";
const tables = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => [f.slice(0, -".json".length), JSON.parse(readFileSync(join(dir, f), "utf8"))]),
);
const result = checkMessages({
  source: "en",
  tables,
  pending: Object.fromEntries(Object.keys(tables).map((l) => [l, pendingFor(toLocale(l))])),
});
console.log(formatProblems(result));
if (!result.ok) process.exitCode = 1;
