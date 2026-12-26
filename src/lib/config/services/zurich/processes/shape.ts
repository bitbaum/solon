/**
 * One dealing with an authority from start to finish, the same card for every
 * one: who it is for, what to bring, the steps, the cost, the time, what
 * happens next and what to do if the answer is no. It extends the short task a
 * place's page shows. Facts only from the office's own page (`source`) or the
 * law; what neither says is left out rather than guessed.
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";
import type { PlaceTask, TaskText } from "../../types";

export type Topic =
  "home" | "family" | "work" | "money" | "residence" | "everyday" | "business" | "disputes";

/** Who reviews a refusal: the route differs by the kind of decision, not by the office. */
export type Remedy =
  "authority" | "insurance" | "tax" | "building" | "tenancy" | "conciliation" | "debt";

/** In the order most readers of these pages need them. */
export const RESIDENCE_PERMITS = ["c", "b-eu", "b", "b-refugee", "l", "f", "s", "n"] as const;
export type Permit = (typeof RESIDENCE_PERMITS)[number];
/** Yes; yes once reported; only with a permission; no. */
export type Verdict = "yes" | "report" | "ask" | "no";

export interface PermitRule {
  permits: readonly Permit[];
  verdict: Verdict;
  text: TaskText;
  law?: readonly ProvisionRef[];
  links?: readonly { label: TaskText; url: string }[];
  /** Processes that are open instead, or come first. */
  instead?: readonly string[];
  /** The letter to send first, in the office's language, with gaps marked "…". */
  letter?: { recipient: readonly string[]; email: string; subject: string; text: string };
}

export interface Process extends PlaceTask {
  topic: Topic;
  /** Slugs of the offices in the directory, the one that decides first. */
  offices: readonly string[];
  who?: TaskText;
  bring?: readonly TaskText[];
  steps: readonly TaskText[];
  /** What happens once it is sent. */
  next?: TaskText;
  remedy?: Remedy;
  /** Days within which the office itself says it answers. Absent where it says nothing. */
  answerDays?: number;
  /** The city's own online services for this, by their number in its register. */
  services?: readonly string[];
  /** What the reader's residence permit changes, where it changes something. */
  permits?: readonly PermitRule[];
  /** The papers this page writes with the reader. */
  maker?: "association";
  /** Other words people use for it, for the search. */
  words?: string;
}

export const t = (en: string, de: string): TaskText => ({ en, de });
export const link = (en: string, de: string, url: string) => ({ label: t(en, de), url });
/** Articles of a federal act, by its number in the systematic collection. */
export const federal = (act: string, ...articles: string[]) =>
  articles.map((article) => ({ authority: "ch", act, article }));

const CITY = "https://www.stadt-zuerich.ch/de";
export { CITY as CITY_PAGES };
export const LIFE = `${CITY}/lebenslagen`;
export const RESIDENTS = `${LIFE}/einwohner-services`;
export const SUPPORT = `${LIFE}/unterstuetzung-und-beratung/finanzielle-unterstuetzung`;
export const PERMITS = `${CITY}/stadtleben/veranstaltungen-und-bewilligungen`;
export const BUILDING = `${CITY}/planen-und-bauen/baubewilligungen/bewilligungsprozess`;
export const SCHOOL = `${CITY}/bildung/volksschule`;
export const CANTON = "https://www.zh.ch/de";
export const SVA = "https://svazurich.ch/ihr-anliegen/privatpersonen";
export const TENANCY = "https://www.gerichte-zh.ch/de/themen/miete/formulare";

export const CIVIL_REGISTRY = "Zivilstandsamt der Stadt Zürich";
export const SVA_SLUG = "sozialversicherungsanstalt-des-kantons-zuerich-sva-zuerich";
