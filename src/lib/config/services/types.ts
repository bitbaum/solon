/**
 * What residents of a place most often need from its authorities, each as one
 * task: who does it, how, what it costs and takes, and the law behind it.
 *
 * Owner, 2026-12-01: "Which government do you have to deal with and how? Those
 * questions shouldn't arise." A place's page lists its tasks first; a place
 * inside another gets the tasks of the nearest place above it that has any
 * (Witikon gets the City of Zürich's). Facts only from the office's own page,
 * read on the day stated; what no opened page says is left out.
 */
import { configTranslation } from "@/lib/i18n/config-catalog";
import type { ProvisionRef } from "@/lib/law/ask/refs";

export interface TaskLink {
  label: TaskText;
  url: string;
}

/** Words in English and in the place's own language; the other languages are in the catalog. */
export type TaskText = { en: string } & Partial<Record<string, string>>;

export interface PlaceTask {
  id: string;
  title: TaskText;
  /** Who does it, as the office names itself. */
  office: string;
  /** What to do, in two or three sentences, in the office's own terms. */
  body: TaskText;
  fee?: TaskText;
  time?: TaskText;
  links: readonly TaskLink[];
  law?: readonly ProvisionRef[];
  /** The office's page each fact above was read from. */
  source: string;
}

export interface PlaceTasks {
  /** The place's path (`switzerland/zurich/bezirk-zurich/zurich`); places inside it inherit the list. */
  path: string;
  /** The day the pages were read. */
  readOn: string;
  tasks: readonly PlaceTask[];
}

/** The words for a reader: the configuration's own, else the catalog's (data/i18n), else English. */
export const textIn = (text: TaskText, locale: string): string =>
  text[locale] ?? configTranslation(text.en, locale) ?? text.en;
