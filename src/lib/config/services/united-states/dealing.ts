/**
 * One dealing in the United States, written short: English only, no office
 * directory, and every one with the day its official page was read.
 */
import type { Process, Topic } from "../process";
import type { TaskLink, TaskText } from "../types";

export const READ_ON = "2026-12-31";

export const en = (text: string): TaskText => ({ en: text });
export const to = (label: string, url: string): TaskLink => ({ label: en(label), url });

export interface Written {
  id: string;
  topic: Topic;
  title: string;
  office: string;
  body: string;
  who?: string;
  bring?: readonly string[];
  steps: readonly string[];
  fee?: string;
  time?: string;
  next?: string;
  /** The official page the facts above were read from. */
  source: string;
  /** What to press; the official page where none is named. */
  links?: readonly TaskLink[];
}

export const dealing = ({
  title,
  body,
  who,
  bring,
  steps,
  fee,
  time,
  next,
  links,
  ...rest
}: Written): Process => ({
  ...rest,
  offices: [],
  readOn: READ_ON,
  title: en(title),
  body: en(body),
  steps: steps.map(en),
  links: links ?? [to("The official page", rest.source)],
  ...(who ? { who: en(who) } : {}),
  ...(bring ? { bring: bring.map(en) } : {}),
  ...(fee ? { fee: en(fee) } : {}),
  ...(time ? { time: en(time) } : {}),
  ...(next ? { next: en(next) } : {}),
});
