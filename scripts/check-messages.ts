/** `pnpm run check:messages`: langkit's check of every message as ICU, in every language. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkMessages, formatProblems } from "@bitbaum/langkit/check";

const dir = "messages";
const tables = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => [f.slice(0, -".json".length), JSON.parse(readFileSync(join(dir, f), "utf8"))]),
);
const result = checkMessages({ source: "en", tables });
console.log(formatProblems(result));
if (!result.ok) process.exitCode = 1;
