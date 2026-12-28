/**
 * Laws that rest on a repealed law, or send people to an office that is gone.
 *
 *   tsx scripts/law-old-rules.ts --from <clone of lexifina/liechtenstein-law>
 *     Applies the rules of src/lib/law/faults/old-rules.ts to Liechtenstein's own law. Fails on a
 *     hit nobody has read: it belongs into data/law/faults/old.json, or old-reviews.json.
 *   tsx scripts/law-old-rules.ts --quotes [site]
 *     Checks that every quote in old.json still stands in the text Solon holds.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { basesOf, goneBodiesIn, issueOf } from "../src/lib/law/faults/old-rules";
import type { LawFault } from "../src/lib/law/faults/types";

const DATA = join(import.meta.dirname, "../data/law/faults");
const json = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;
const held = json<LawFault[]>(join(DATA, "old.json"));
const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const [mode, value] = process.argv.slice(2);

function rules(root: string) {
  const { notFindings } = json<{ notFindings: Record<string, string> }>(
    join(DATA, "old-reviews.json"),
  );
  const { acts } = json<{ acts: { lr: string; lgbl: string; slug: string }[] }>(
    join(root, "data/current-acts.json"),
  );
  // The three acts the copy keeps with their whole history are not in its table.
  const inForce = new Set([
    ...acts.map((a) => issueOf(a.lgbl)),
    ...["1921.015", "1973.050", "2004.032"],
  ]);
  const known = new Set(held.filter((f) => f.authority === "li").map((f) => `${f.act}:${f.kind}`));
  const unread = new Set<string>();
  for (const act of acts) {
    // Treaties (0) are nobody's to correct alone; 170.551 only lists Swiss law that applies.
    if (act.lr.startsWith("0") || act.lr.startsWith("170.551")) continue;
    const dir = join(root, "landesrecht", act.lr[0]!, act.slug);
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md");
    const read = (f: string) => readFileSync(join(dir, f), "utf8");
    const preamble = files.find((f) => f === "ingress.md" || f === "text.md");
    const gone = preamble ? basesOf(read(preamble)).filter((b) => !inForce.has(b)) : [];
    const hits = [
      gone.length > 0 && ["basis-gone", gone.join(", ")],
      files.some((f) => goneBodiesIn(read(f), "li").length > 0) && ["gone-body", ""],
    ].filter((h): h is [string, string] => Boolean(h));
    for (const [kind, what] of hits) {
      const id = `${act.lr}:${kind}`;
      if (!known.has(id) && !notFindings[id]) unread.add(`${id} ${what}`);
    }
  }
  console.log(`${acts.length} acts, ${held.length} findings held, ${unread.size} hits unread`);
  for (const line of unread) console.error(`  ${line}`);
  if (unread.size > 0) process.exitCode = 1;
}

async function quotes(site: string) {
  const answers = new Map<string, Record<string, unknown> | null>();
  const get = async (path: string): Promise<Record<string, unknown> | null> => {
    if (answers.has(path)) return answers.get(path)!;
    const answer = await fetch(`${site}/api/v1/law/${path}`);
    if (answer.status === 429 || answer.status === 503) {
      const wait = Number(answer.headers.get("retry-after")) || 5;
      await new Promise((done) => setTimeout(done, wait * 1000));
      return get(path);
    }
    const body = answer.ok ? ((await answer.json()) as Record<string, unknown>) : null;
    answers.set(path, body);
    return body;
  };
  let wrong = 0;
  const check = async (authority: string, act: string, article: string, quote: string) => {
    const found = (await get(`acts?${new URLSearchParams({ authority, number: act })}`)) as {
      acts: { id: string }[];
    } | null;
    for (const { id } of found?.acts ?? [])
      for (const path of article ? [`art_${article}`, `par_${article}`] : ["part_1", "text"]) {
        const provision = await get(`provisions?${new URLSearchParams({ act: id, path })}`);
        if (provision && flat(String(provision.text)).includes(quote)) return;
      }
    wrong += 1;
    console.error(`  not found: ${authority} ${act} ${article}: ${quote}`);
  };
  for (const f of held) {
    if (f.quote) await check(f.authority, f.act, f.article, f.quote);
    // An act Solon does not hold is quoted with the page it was read on.
    if (f.other && !f.other.url)
      await check(f.authority, f.other.act, f.other.article, f.other.quote);
  }
  console.log(`${held.length} findings, ${wrong} quotes not found`);
  if (wrong > 0) process.exitCode = 1;
}

if (mode === "--from" && value) rules(value);
else if (mode === "--quotes") void quotes(value ?? "https://solon.orangecat.ch");
else {
  console.error("say --from <copy of the law> or --quotes");
  process.exitCode = 1;
}
