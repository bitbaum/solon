/**
 * Two towns for the assistant: the rows of the comparison as sources, so that "what does Vaduz do
 * that Zurich does not?" is answered from what is written, residents' numbers beside it.
 */
import type { Locale } from "@/i18n/routing";
import type { GovernedTown } from "@/lib/config/places/towns";
import { COMPARED, compareTowns, townName, type Row, type Side } from "@/lib/wants/compare";
import type { Reported } from "@/lib/wants/reports";
import type { KnownSource } from "./page";

/** More than this and a free model loses the thread. */
const MAX_ROWS = 8;

/** The towns a question names, in the order written out; the reader's own first where it names one. */
export function townsNamed(
  question: string,
  here: GovernedTown | null,
): [GovernedTown, GovernedTown] | null {
  const said = question.toLowerCase();
  const named = COMPARED.filter((t) =>
    [t.slug, ...["en", "de", "fr", "it"].map((l) => townName(t, l).toLowerCase())].some((n) =>
      said.includes(n),
    ),
  );
  const [a, b] = here && !named.includes(here) ? [here, ...named] : named;
  return a && b ? [a, b] : null;
}

const has = (s: Side) => s.ways.length > 0;
const wordsOf = (text: string) => text.toLowerCase().match(/\p{L}{4,}/gu) ?? [];

function say(name: string, side: Side, reported: Reported | undefined, currency: string): string {
  const official = side.official
    ? [`official way "${side.official.title}"`, side.official.fee, side.official.time]
        .filter(Boolean)
        .join("; ")
    : has(side)
      ? "a way is written out"
      : "we have not found anyone who does this here";
  const residents = reported
    ? ` Residents (${reported.n}) say: ${reported.cost === null ? "" : `${currency} ${reported.cost}`} ${reported.days === null ? "" : `${reported.days} days`} (their word, not checked).`
    : "";
  return `In ${name}: ${official}.${residents}`;
}

export function compareSources(
  towns: [GovernedTown, GovernedTown],
  question: string,
  locale: Locale,
  reported: readonly [Record<string, Reported>, Record<string, Reported>],
): KnownSource[] {
  const [a, b] = towns;
  const names = [townName(a, locale), townName(b, locale)] as const;
  const href = `/${a.slug}/vs/${b.slug}`;
  const rows = compareTowns(a, b, locale).flatMap((d) => d.rows);
  const only = (i: 0 | 1) =>
    rows.filter((r) => has(r.sides[i]) && !has(r.sides[1 - i]!)).map((r) => r.title);
  const listed = (titles: string[]) => (titles.length ? titles.join(", ") : "nothing");
  const wanted = new Set(wordsOf(question));
  const hits = (r: Row) => wordsOf(r.title).filter((w) => wanted.has(w)).length;
  const picked = [...rows]
    .filter((r) => hits(r) > 0 || (r.sides[0].official?.fee && r.sides[1].official?.fee))
    .sort((x, y) => hits(y) - hits(x))
    .slice(0, MAX_ROWS);
  const money = [a.currency, b.currency];
  return [
    {
      // Each half names both towns: a free model turns "the other way round" the wrong way round.
      text: `${names[0]} has these and we have not found them in ${names[1]}: ${listed(only(0))}. ${names[1]} has these and we have not found them in ${names[0]}: ${listed(only(1))}. Everything else was found in both or in neither.`,
      href,
    },
    ...picked.map((r) => ({
      text: `${r.title}. ${say(names[0], r.sides[0], reported[0][r.want], money[0]!)} ${say(names[1], r.sides[1], reported[1][r.want], money[1]!)}`,
      href,
    })),
  ];
}
