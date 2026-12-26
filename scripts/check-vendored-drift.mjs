#!/usr/bin/env node
/**
 * Packages whose SSOT is bitbaum/orangecat packages/<name>. Solon carries a
 * byte-for-byte copy in src/lib/<name> until each package has a repository or
 * an npm release of its own. A copy drifts; this gate makes the copy safe: it
 * fetches each package's source from OrangeCat's main and fails when any file
 * here differs from it (the four-line VENDORED header aside).
 *
 * Runs in CI (network). Locally: `pnpm run check:vendored-drift`.
 * To update: copy the files from OrangeCat, keep the header, commit.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGES = [
  { name: "collective-kinds", files: ["kinds.ts", "place.ts", "legal.ts", "index.ts"] },
  { name: "tax-model", files: ["model.ts", "evaluate.ts", "index.ts"] },
];
const SOURCE =
  process.env.VENDORED_SOURCE ??
  "https://raw.githubusercontent.com/bitbaum/orangecat/main/packages";
const HEADER_LINES = 4;

const stripHeader = (text) => {
  const lines = text.split("\n");
  return lines[0]?.startsWith("// VENDORED") ? lines.slice(HEADER_LINES).join("\n") : text;
};

/** GitHub is busy now and then (503, 429, a dropped line): that is not drift, so ask again. */
async function get(url) {
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch(url).catch(() => null);
    const busy = !res || res.status === 429 || res.status >= 500;
    if (!busy || attempt === 4) return res;
    await new Promise((done) => setTimeout(done, attempt * 5_000));
  }
}

let drifted = 0;
for (const { name, files } of PACKAGES) {
  for (const file of files) {
    const url = `${SOURCE}/${name}/src/${file}`;
    const res = await get(url);
    if (!res?.ok) {
      console.error(`❌ could not fetch ${url}: ${res?.status ?? "no answer"}`);
      process.exit(2);
    }
    const upstream = (await res.text()).trim();
    const local = stripHeader(
      readFileSync(join(process.cwd(), "src", "lib", name, file), "utf8"),
    ).trim();
    if (upstream !== local) {
      drifted += 1;
      console.error(
        `❌ src/lib/${name}/${file} differs from OrangeCat's packages/${name}/src/${file}`,
      );
    }
  }
}
if (drifted) {
  console.error(
    `\n${drifted} file(s) drifted. Copy packages/<name>/src/* from bitbaum/orangecat main, keep the VENDORED header, commit.`,
  );
  process.exit(1);
}
for (const { name, files } of PACKAGES) {
  console.log(`✅ ${name}: ${files.length} files identical to bitbaum/orangecat main`);
}
