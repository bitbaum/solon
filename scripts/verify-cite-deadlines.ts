/**
 * Re-checks every curated deadline and computation rule (src/lib/law/cite/deadlines.ts)
 * against the law as Solon serves it and as the publisher publishes it:
 *
 *  1. the act is found by its number at `/api/v1/law/acts`;
 *  2. the provision is read at `/api/v1/law/provisions`, and the quote is a
 *     literal substring of its German text;
 *  3. the quote is also found on the publisher's page the text was read from
 *     (the Fedlex filestore HTML), whitespace and markup aside.
 *
 * Not part of CI: it reads the network. Run it after a new consolidation:
 *   pnpm tsx scripts/verify-cite-deadlines.ts [--api https://solon.orangecat.ch] [--no-publisher]
 * Exit code 1 when any quote is not found.
 */
import { COMPUTATION_RULES, CURATED_DEADLINES } from "../src/lib/law/cite/deadlines";

const args = process.argv.slice(2);
const API = (
  args.includes("--api") ? args[args.indexOf("--api") + 1]! : "https://solon.orangecat.ch"
).replace(/\/$/, "");
const CHECK_PUBLISHER = !args.includes("--no-publisher");

interface Check {
  id: string;
  authority: string;
  sr: string;
  path: string;
  quote: string;
}

const checks: Check[] = [
  ...CURATED_DEADLINES.map((d) => ({ ...d })),
  ...COMPUTATION_RULES.flatMap((r) =>
    r.sources.map((s, i) => ({ id: `rule ${r.ref} #${i + 1}`, ...s })),
  ),
];

const actIds = new Map<string, string | null>();
const pages = new Map<string, string | null>();
interface Provision {
  text: string;
  lang: string;
  inForceFrom: string;
  sourceUrl: string | null;
}
const provisions = new Map<string, Provision | number>();

/** Solon's API allows about one request a second per address (heavy-limit.ts): pace, and wait out a 429. */
let last = 0;
async function solon(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const wait = last + 1_100 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (res.status !== 429 || attempt >= 3) return res;
    const after = Number(res.headers.get("retry-after") ?? "30");
    await new Promise((r) => setTimeout(r, after * 1_000));
  }
}

async function json(url: string): Promise<unknown> {
  const res = await solon(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function actId(authority: string, sr: string): Promise<string | null> {
  const key = `${authority}:${sr}`;
  if (!actIds.has(key)) {
    const body = (await json(
      `${API}/api/v1/law/acts?number=${encodeURIComponent(sr)}&authority=${authority}&inForce=1`,
    )) as { acts: { id: string }[] };
    actIds.set(key, body.acts[0]?.id ?? null);
  }
  return actIds.get(key)!;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
function pageText(html: string): string {
  return squash(
    html
      .replace(/<sup[^>]*>.*?<\/sup>/gs, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m),
  ).normalize("NFC");
}

async function publisherText(url: string): Promise<string | null> {
  if (!pages.has(url)) {
    const res = await fetch(url);
    pages.set(url, res.ok ? pageText(await res.text()) : null);
  }
  return pages.get(url)!;
}

async function main() {
  let failed = 0;
  for (const check of checks) {
    const id = await actId(check.authority, check.sr);
    if (!id) {
      failed++;
      console.log(`FAIL ${check.id}: no act ${check.authority} ${check.sr}`);
      continue;
    }
    const url = `${API}/api/v1/law/provisions?act=${id}&path=${encodeURIComponent(check.path)}&lang=de`;
    if (!provisions.has(url)) {
      const res = await solon(url);
      provisions.set(url, res.ok ? ((await res.json()) as Provision) : res.status);
    }
    const p = provisions.get(url)!;
    if (typeof p === "number") {
      failed++;
      console.log(`FAIL ${check.id}: ${check.sr} ${check.path} not held (${p})`);
      continue;
    }
    if (p.lang !== "de" || !p.text.includes(check.quote)) {
      failed++;
      console.log(
        `FAIL ${check.id}: quote not in the held ${p.lang} text of ${check.sr} ${check.path}`,
      );
      continue;
    }
    let publisher = "publisher not checked";
    if (CHECK_PUBLISHER && p.sourceUrl) {
      const text = await publisherText(p.sourceUrl);
      if (text === null) publisher = "publisher page unreadable";
      else if (!text.includes(squash(check.quote))) {
        failed++;
        console.log(`FAIL ${check.id}: quote not on the publisher's page ${p.sourceUrl}`);
        continue;
      } else publisher = "publisher ok";
    }
    console.log(
      `ok   ${check.id} (${check.sr} ${check.path}, version ${p.inForceFrom}, ${publisher})`,
    );
  }
  console.log(`\n${checks.length - failed} of ${checks.length} verified`);
  process.exit(failed ? 1 : 0);
}

void main();
