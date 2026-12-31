/**
 * The shape of an official route (see ./routes.ts), apart so the lists of
 * routes in several files can share it without importing each other.
 */
import type { Locale } from "@/i18n/routing";
import type { LetterTemplate } from "@/lib/law/amend/letter";
import type { BodyKind } from "@/lib/config/bodies/types";
import type { ActKind } from "./index";

export type RouteVenue = "voters" | "legislature" | "town_meeting" | "authorities";

/**
 * Whom a route is open to, so a page can tell a reader which way is theirs
 * and never leave them at one that is not: everyone; those who live there, with
 * or without the vote; those entitled to vote
 * where the law applies; members of the legislature; or the person a decision
 * is addressed to (a fine).
 */
export type RouteOpenTo = "everyone" | "residents" | "voters" | "members" | "person_concerned";

/**
 * A route's words in one language, written from the source's own words. Every
 * field replaces the English one; a field left out stays English. The numbers
 * are not repeated here: they are read from `signatures` and `window`.
 *
 * `whoMaySign` takes the place the language's `Amend.amendment.routeBar` and
 * `routeShare` give it: after "von" in German (the dative), after "de" in
 * French and "di" in Italian (no article), after "подписывают:" in Russian
 * (the nominative). Where the route has no bar it stands alone (`routeNoBar`).
 * `signatureBase` follows "von" (German), "de" (French), "di" (Italian) and
 * the percent sign in Russian (the genitive).
 */
export interface RouteText {
  name: string;
  whoMaySign: string;
  /** Who else may start the route without signatures, read after `routeAlsoBy`. */
  alsoBy?: string;
  alsoRequired?: readonly string[];
  cannotChange?: string;
  outcome: string;
  /** The base of a share ("of those who voted ..."), when the route has one. */
  signatureBase?: string;
  /** The source's title and provision, as the source words them. */
  sourceTitle?: string;
  provision?: string;
  /** The part of the country a local route concerns. */
  concerns?: string;
}

/** A local-say example's words in another language; `place` only where its name differs. */
export interface LocalSayText {
  place?: string;
  what: string;
}

export interface OfficialRoute {
  key: string;
  /** Key in LAW_AUTHORITIES whose law the route changes. */
  authority: string;
  name: string;
  /** What a route of this kind can change; an amendment to another kind of act cannot take it. */
  appliesTo: readonly ActKind[];
  /** Who decides once the route's bar is met. */
  venue: RouteVenue;
  /** Who may sign, in the source's own terms: a plural noun phrase, read after "signatures from". */
  whoMaySign: string;
  /** Who else may start the route without signatures (a government, a council, municipalities). */
  alsoBy?: string;
  /**
   * The kinds of body the source names as able to start the route or to carry it in, in the
   * source's order. A page links each to the body of that kind recorded for the route's place
   * (src/lib/config/bodies); a kind with no body recorded links nothing, and the words above
   * still say who.
   */
  startedBy?: readonly BodyKind[];
  /**
   * How many must sign: a number, or a share of a stated base (Wyoming's 15%
   * of those who voted in the last general election); null when the route has
   * no bar.
   */
  signatures: { count: number } | { percent: number; of: string } | null;
  /** With `signatures` null: there is a bar, but another body sets it (`alsoRequired` says who). */
  barSetElsewhere?: true;
  /** What else the route requires, in the source's own terms (a spread across counties, sponsors). */
  alsoRequired?: readonly string[];
  /** What the route cannot be used for, in the source's own terms. */
  cannotChange?: string;
  /** How long the signatures may take, from the day the route says it starts; null when unbounded. */
  window: { months: number } | { days: number } | null;
  /** What the route obliges the authority to do once it is taken. */
  outcome: string;
  source: { title: string; provision: string; url: string; readOn: string };
  /** The route's words in other languages; English (the fields above) is the fallback. */
  text?: Partial<Record<Exclude<Locale, "en">, RouteText>>;
  /** Whom the route is open to, when its source says. */
  openTo?: RouteOpenTo;
  /**
   * "law" (the default): the route changes the law. "case": it is how one
   * person contests a decision taken under the law, such as their own fine;
   * it changes nothing for anyone else.
   */
  purpose?: "law" | "case";
  /** Where the route is taken online, when the authority runs or accepts such a service. */
  online?: { name: string; url: string };
  /** The letter Solon drafts for this route: where it goes and what the place's law makes it say. */
  letter?: LetterTemplate;
  /**
   * A route by which a part of the country (a state, region, island, commune)
   * obtains more say over its own affairs under the country's law: shown
   * apart, under "how a part of it gets more say".
   */
  local?: boolean;
  /** The part of the country a local route concerns ("Sardinia"), when it is one place. */
  concerns?: string;
  /** The provision's words as read; `original` where `text` is a translation of them. */
  quote?: { text: string; original?: string };
}
