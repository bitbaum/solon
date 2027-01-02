/**
 * The bodies of every place that has any recorded, and the few questions asked
 * of them. A place's bodies are content: a new place is a file beside this one
 * and a line in the list. Nothing here, and nothing that reads this, names a
 * place or a body (design: docs/design/2026-12-bodies.md).
 */
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { LIECHTENSTEIN_BODIES } from "./liechtenstein";
import { SOUTH_OSSETIA_BODIES } from "./south-ossetia";
import { BODY_KINDS, type BodyKind, type BodyLink, type PlaceBody } from "./types";

export { BODY_KINDS };
export type { BodyKind, BodyLink, PlaceBody };

export const PLACE_BODIES: readonly PlaceBody[] = [
  ...SOUTH_OSSETIA_BODIES,
  ...LIECHTENSTEIN_BODIES,
];

/** A place's identifier as Places writes one on a page: `scheme:value`. */
const refOf = (place: PlaceBody["place"]) => `${place.scheme}:${place.value}`;

/** In the order of the kinds, then as recorded, so the same kind sits in the same place everywhere. */
const inOrder = (bodies: readonly PlaceBody[]): PlaceBody[] =>
  [...bodies].sort((a, b) => BODY_KINDS.indexOf(a.kind) - BODY_KINDS.indexOf(b.kind));

/** The bodies of the place that carries any of these identifiers (`scheme:value`); its own, none inherited. */
export function bodiesOfPlace(refs: readonly string[]): PlaceBody[] {
  const own = new Set(refs);
  return inOrder(PLACE_BODIES.filter((body) => own.has(refOf(body.place))));
}

/**
 * The bodies of the place a law authority speaks for. Null for an authority
 * that speaks for no single place (model texts, a union, the cantons
 * together): no body can hang off a place that is not one.
 */
export function bodiesOfAuthority(authority: string): PlaceBody[] | null {
  const place = LAW_AUTHORITIES.find((a) => a.key === authority)?.place;
  return place ? bodiesOfPlace([refOf(place)]) : null;
}

/** The bodies of these kinds for an authority's place, in the order the kinds are asked for. */
export function bodiesOfKinds(authority: string, kinds: readonly BodyKind[]): PlaceBody[] {
  const bodies = bodiesOfAuthority(authority) ?? [];
  return kinds.flatMap((kind) => bodies.filter((body) => body.kind === kind));
}

function bodyOf(key: string): PlaceBody {
  const body = PLACE_BODIES.find((b) => b.key === key);
  if (!body) throw new Error(`No body recorded: ${key}`);
  return body;
}

/** A body's website by its key, for a module that cites the site and must not type it again. */
export const bodySite = (key: string): string => bodyOf(key).website.url;

/**
 * A body as the publisher of what was read on its site: its name, and the text when one is named
 * ("Parliament of …: the Constitution of …"). A source or a quote names its publisher through
 * this, so a body is called the same wherever it is cited. In English, or in a language the body
 * has a name in.
 */
export function bodyPublisher(key: string, text?: string, language = "en"): string {
  const name = bodyOf(key).name[language];
  if (!name) throw new Error(`${key} has no name in ${language}`);
  return text ? `${name}: ${text}` : name;
}

/**
 * How a body is named to a reader: what it calls itself, in its own language,
 * and beneath it the same in the reader's language where one is recorded,
 * else in English. One line where the two are the same.
 */
export function bodyName(
  body: PlaceBody,
  locale: string,
): { own: string; lang: string; gloss: string | null } {
  const own = body.name[body.language] ?? body.name.en;
  const gloss = body.name[locale] ?? body.name.en;
  return { own, lang: body.language, gloss: gloss === own ? null : gloss };
}
