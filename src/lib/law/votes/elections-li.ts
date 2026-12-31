/**
 * For which party a member of Liechtenstein's Landtag was elected, from the official election site's
 * lists of candidates (deputies stand on them too). A member who later left the party still counts for
 * the list they were elected on, and the pages say so.
 */
import { getText } from "../publishers/http";

const HOSTS = ["www.landtagswahlen.li"];
/** The site's number for each election, newest first. */
const ELECTIONS = [
  { year: 2025, id: 16 },
  { year: 2021, id: 12 },
  { year: 2017, id: 10 },
  { year: 2013, id: 8 },
  { year: 2009, id: 7 },
] as const;

const PLAIN: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
/** One key for "Muster Jürg" and "Juerg Muster". A name in brackets counts as one more word. */
export const nameKey = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => PLAIN[c]!)
    .normalize("NFD")
    .replace(/[^a-z]+/g, " ")
    .trim()
    .split(" ")
    .sort()
    .join(" ");

/** The party of the one candidate a name can mean: the same words, or all of the shorter name's in the longer. */
export function partyOf(name: string, parties: ReadonlyMap<string, string>): string | null {
  const key = nameKey(name);
  const same = parties.get(key);
  if (same) return same;
  const words = key.split(" ");
  const fits = [...parties].filter(([other]) => {
    const theirs = other.split(" ");
    const [short, long] = words.length < theirs.length ? [words, theirs] : [theirs, words];
    return short.length > 1 && short.every((w) => long.includes(w));
  });
  return fits.length === 1 ? fits[0]![1] : null;
}

/** Every candidate's party on one election's page: the party's name stands above its candidates. */
export function partiesOfPage(html: string): Map<string, string> {
  const page = html.replace(/\s+/g, " ").replace(/&nbsp;/g, " ");
  const parties = new Set(
    [...page.matchAll(/<a[^>]*id="content_repFlags_a_\d+"[^>]*>([^<]+)<\/a>/g)]
      .slice(1)
      .map((m) => m[1]!.trim()),
  );
  const found = new Map<string, string>();
  let party: string | null = null;
  for (const [, heading, person] of page.matchAll(
    /<div[^>]*>\s*([^<>]{1,12}?)\s*<\/div>|<a[^>]*href="\/kandidat\/\d+\/[^"]*"[^>]*>\s*<span[^>]*>\s*<span[^>]*>(.*?)<\/span>/g,
  ))
    if (heading && parties.has(heading)) party = heading;
    else if (person && party) found.set(nameKey(person.replace(/<[^>]+>/g, " ")), party);
  return found;
}

export async function electedFor(
  doFetch: typeof fetch,
): Promise<(name: string, takenAt: string) => string | null> {
  const lists = [];
  for (const { year, id } of ELECTIONS) {
    const page = await getText(`https://${HOSTS[0]}/kandidaten/${id}`, doFetch, HOSTS);
    // A new Landtag opens in March.
    lists.push({ from: `${year}-03-01`, parties: partiesOfPage(page) });
  }
  return (name, takenAt) => {
    for (const list of lists)
      if (list.from <= takenAt) {
        const party = partyOf(name, list.parties);
        if (party) return party;
      }
    return null;
  };
}
