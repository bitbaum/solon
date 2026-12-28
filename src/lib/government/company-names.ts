/**
 * Whether a company's name is still free in Switzerland, read from the federal
 * register's open data (LINDAS). A new name has to differ clearly from every
 * company already entered (OR 951); how clearly, the register decides. So this
 * shows the names that stand in the way or close by, and never says "allowed".
 */
import { firmAs } from "./company";

const ENDPOINT = "https://register.ld.admin.ch/query";
const TIMEOUT_MS = 12_000;
const MOST = 12;
/** A first word shorter than this is in too many names to say anything. */
const TELLING = 4;

export interface CompanyNames {
  /** Entered already, letter for letter but for the legal form. */
  taken: string[];
  /** Entered already with the same words in them. */
  close: string[];
}

/** The part of a name that tells companies apart: without its legal form, in small letters. */
export const coreOf = (name: string) =>
  firmAs(name, "company")
    .replace(/ GmbH$/, "")
    .toLowerCase();
const LEGAL_FORM = /[\s,]+(gmbh|ag|sa|sàrl|sarl|sagl|ltd\.?|llc|kg|klg|ef)$/iu;
const bare = (name: string) => name.trim().replace(LEGAL_FORM, "").toLowerCase();

/** A string literal of the query language: nothing a person types can end it. */
export const literal = (s: string) =>
  `"${s.replace(/\p{Cc}/gu, " ").replace(/[\\"]/g, (c) => `\\${c}`)}"`;

export const nameQuery = (part: string) => `PREFIX schema: <http://schema.org/>
PREFIX admin: <https://schema.ld.admin.ch/>
SELECT DISTINCT ?name WHERE {
  ?company a admin:ZefixOrganisation ; schema:legalName ?name .
  FILTER(CONTAINS(LCASE(STR(?name)), ${literal(part)}))
} LIMIT 60`;

async function namesWith(part: string, fetcher: typeof fetch): Promise<string[]> {
  const res = await fetcher(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/sparql-results+json",
    },
    body: new URLSearchParams({ query: nameQuery(part) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`company register: ${res.status}`);
  const { results } = (await res.json()) as {
    results: { bindings: { name: { value: string } }[] };
  };
  return results.bindings.map((b) => b.name.value);
}

/** Pure: which of the names found are the same, and which are close: the words themselves first, then the shortest. */
export function sortNames(core: string, found: readonly string[]): CompanyNames {
  const inside = (n: string) => (` ${n.toLowerCase()}`.includes(` ${core}`) ? 0 : 1);
  const names = [...new Set(found)].sort(
    (a, b) => inside(a) - inside(b) || a.length - b.length || a.localeCompare(b),
  );
  return {
    taken: names.filter((n) => bare(n) === core).slice(0, MOST),
    close: names.filter((n) => bare(n) !== core).slice(0, MOST),
  };
}

export async function companyNames(name: string, fetcher = fetch): Promise<CompanyNames> {
  const core = coreOf(name);
  const first = core.split(" ")[0]!;
  // Where nothing has all its words, the first one alone may still stand in the way. The register
  // takes seconds to answer, so both are asked at once.
  const [whole, start] = await Promise.all([
    namesWith(core, fetcher),
    first === core || first.length < TELLING ? [] : namesWith(first, fetcher),
  ]);
  return sortNames(core, whole.length ? whole : start);
}
