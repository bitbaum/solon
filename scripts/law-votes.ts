/**
 * Reads how a parliament voted. Prints counts only, never a name.
 *
 *   tsx scripts/law-votes.ts --check <reader> [--laws <clone of lexifina/liechtenstein-law>]
 *     Reads every record and says how many add up, and how many laws find their vote. Stores nothing.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { landtagLi } from "../src/lib/law/votes/landtag-li";
import { names, passedOn } from "../src/lib/law/votes/match";
import type { RecordedVote, VoteReader } from "../src/lib/law/votes/types";
import { read } from "../src/lib/law/publishers/http";

const READERS: Record<string, VoteReader> = { [landtagLi.key]: landtagLi };
const args = process.argv.slice(2);
const option = (name: string) => args[args.indexOf(name) + 1];
const AT_ONCE = 4;

async function check(reader: VoteReader, laws?: string) {
  const records = await reader.list(fetch);
  const votes: RecordedVote[] = [];
  const failed: string[] = [];
  let bytesRead = 0;
  const queue = [...records];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let r = queue.shift(); r; r = queue.shift())
        try {
          const got = await read(r.url, fetch, reader.hosts);
          bytesRead += got.bytes.length;
          votes.push(...(await reader.read(got.bytes, r)));
        } catch (error) {
          failed.push(`${r.ref}: ${(error as Error).message.slice(0, 160)}`);
        }
    }),
  );
  const finals = votes.filter((v) => v.final);
  console.log(
    `${records.length} records, ${(bytesRead / 1e6).toFixed(1)} MB, ${failed.length} not read, ${votes.length} votes, ${finals.length} final`,
  );
  const voters = new Set(votes.flatMap((v) => v.ballots.map((b) => b.name)));
  console.log(`${voters.size} different spellings of voters`);
  const years = new Map<string, number>();
  for (const v of votes)
    years.set(v.takenAt.slice(0, 4), (years.get(v.takenAt.slice(0, 4)) ?? 0) + 1);
  console.log(
    [...years]
      .sort()
      .map(([y, n]) => `${y}:${n}`)
      .join(" "),
  );
  for (const f of failed) console.log(`  not read ${f}`);
  if (laws) matchLaws(finals, laws, records[0]!.ref);
  return votes;
}

function matchLaws(finals: RecordedVote[], root: string, first: string) {
  const { acts } = JSON.parse(readFileSync(join(root, "data/current-acts.json"), "utf8")) as {
    acts: { lr: string; title: string; source_law_details?: { law: string; title: string }[] }[];
  };
  const since = `${first.slice(0, 4)}-${first.slice(4, 6)}-${first.slice(6, 8)}`;
  const made = new Map<string, string>();
  for (const a of acts)
    for (const { law, title } of [{ law: a.lr, title: a.title }, ...(a.source_law_details ?? [])])
      if (/gesetz\b/i.test(title.split(" vom ")[0]!) && (passedOn(title) ?? "") >= since)
        made.set(`${law} ${title}`, title);
  let found = 0;
  let dayOnly = 0;
  const missed: string[] = [];
  for (const [key, title] of made) {
    const day = finals.filter((v) => v.takenAt.startsWith(passedOn(title)!));
    if (day.some((v) => names(v.matter, title))) found++;
    else if (day.length > 0) (dayOnly++, missed.push(key));
  }
  console.log(
    `${made.size} laws passed since ${since}: ${found} find their vote, ${dayOnly} only the day`,
  );
  for (const m of missed.slice(0, 40)) console.log(`  no name: ${m}`);
}

const reader = READERS[option("--check") ?? ""];
if (!args.includes("--check") || !reader) {
  console.error(`say --check and one of: ${Object.keys(READERS).join(", ")}`);
  process.exitCode = 1;
} else void check(reader, args.includes("--laws") ? option("--laws") : undefined);
