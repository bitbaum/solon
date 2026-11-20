/**
 * What the law says, topic by topic, for the places on /compare, and, apart
 * from it, how it is reported to be enforced. A topic is a rubric
 * (src/lib/config/statistics/rubrics.ts); a place's answer is the coding that
 * applies to it, read for that place or for a place it lies in (Zürich takes
 * Switzerland's federal law). Enforcement records are attached to a topic by
 * the act they are about: the act the place's coding was read from. They are
 * never merged into the coding and never move a place on the scale.
 */
import type { Database } from "@/lib/db/client";
import type { PlacesConfig } from "@/lib/config/places/schema";
import { RUBRICS } from "@/lib/config/statistics/rubrics";
import { cite } from "@/lib/i18n/config-catalog";
import { DIMENSIONS } from "@/lib/config/statistics/dimensions";
import { freerOrder, pointOf, type Rubric } from "@/lib/statistics/assessments";
import { currentRecords, loadAssessments, type AssessmentRow } from "@/lib/statistics/read";
import type { ActRef, EnforcementBody } from "@/lib/statistics/records";
import type { AssessmentConfidence } from "@/lib/statistics/vocabulary";
import type { CompareColumn } from "./compare-view";
import { localized } from "./place-view";

export interface LawLink {
  label: string;
  href: string;
  /** Solon's own law page (true) or the publisher's (false). */
  inSolon: boolean;
}

export interface LawCoding {
  value: number;
  point: string;
  /** What puts the place there, in a sentence or three. */
  reading: string;
  /** The place the coding was read for, when it is not the column's own (Switzerland, for Zürich). */
  via: string | null;
  provisions: LawLink[];
  quotes: { text: string; lang: string; translation: string | null }[];
  confidence: AssessmentConfidence;
  confidenceNote: string;
  open: string | null;
  settled: boolean;
  codedBy: string;
  recordKey: string;
}

export interface LawEnforcement {
  summary: string;
  statedBy: string;
  from: string;
  to: string | null;
  confidence: AssessmentConfidence;
  confidenceNote: string;
  /** The place the statement is about, when it is not the column's own. */
  via: string | null;
  sources: { publisher: string; url: string; read: string }[];
  recordKey: string;
}

export interface LawCell {
  slugPath: string;
  name: string;
  coding: LawCoding | null;
  enforcement: LawEnforcement[];
}

export interface LawTopic {
  key: string;
  label: string;
  question: string;
  scale: { value: number; label: string; definition: string }[];
  /** Which end of the scale leaves the decision to the person; null when the rubric names none. */
  freer: "lower" | "higher" | null;
  cells: LawCell[];
  /** The places from the freer end, sharing a rank on one point; null without a free end or under two codings. */
  order: { slugPath: string; name: string; value: number; rank: number }[] | null;
  /** What would fill the enforcement layer, from the topic's dimension. */
  wanted: string | null;
  author: string;
}

export interface EnforcementRow {
  recordKey: string;
  jurisdictionId: string;
  body: EnforcementBody;
}

const sameAct = (a: ActRef, b: ActRef) =>
  a.authority === b.authority && a.scheme === b.scheme && a.value === b.value;

/** The coding nearest the place: its own, else the closest place it lies in. */
function codingFor(
  column: CompareColumn,
  rows: readonly AssessmentRow[],
): { row: AssessmentRow; via: string | null } | null {
  for (const place of [...column.chain].reverse()) {
    const row = rows.find((r) => r.jurisdictionId === place.id);
    if (row) return { row, via: place.slugPath === column.slugPath ? null : place.name };
  }
  return null;
}

/**
 * The topics as /compare shows them (pure). A topic is shown when at least one
 * place has a coding on it; topics with a free end come first.
 */
export function lawTopicsView(input: {
  columns: readonly CompareColumn[];
  rubrics: readonly Rubric[];
  codings: readonly AssessmentRow[];
  /** Each provision's link, by the record and label it is cited under. */
  links: ReadonlyMap<string, LawLink>;
  enforcement: readonly EnforcementRow[];
  wanted: ReadonlyMap<string, string>;
  locale: string;
}): LawTopic[] {
  const { columns, locale } = input;
  const topics: LawTopic[] = [];
  for (const rubric of input.rubrics) {
    const rows = input.codings.filter((c) => c.body.rubric === rubric.key);
    const cells: LawCell[] = columns.map((column) => {
      const found = codingFor(column, rows);
      const acts = found ? found.row.body.provisions.map((p) => p.act) : [];
      const enforcement = input.enforcement
        .filter((e) => column.chain.some((p) => p.id === e.jurisdictionId))
        .filter((e) => acts.some((a) => sameAct(a, e.body.act)))
        .sort((a, b) => b.body.from.localeCompare(a.body.from))
        .map((e) => {
          const place = column.chain.find((p) => p.id === e.jurisdictionId)!;
          return {
            summary: localized(e.body.summary, locale),
            statedBy: e.body.statedBy,
            from: e.body.from,
            to: e.body.to,
            confidence: e.body.confidence,
            confidenceNote: localized(e.body.confidenceNote, locale),
            via: place.slugPath === column.slugPath ? null : place.name,
            sources: e.body.evidence.map((v) => ({
              publisher: v.publisher,
              url: v.url,
              read: v.read,
            })),
            recordKey: e.recordKey,
          };
        });
      if (!found)
        return { slugPath: column.slugPath, name: column.name, coding: null, enforcement };
      const { row, via } = found;
      const point = pointOf(rubric, row.body.value);
      return {
        slugPath: column.slugPath,
        name: column.name,
        coding: {
          value: row.body.value,
          point: point ? localized(point.label, locale) : String(row.body.value),
          reading: localized(row.body.reading, locale),
          via,
          provisions: row.body.provisions.flatMap((p) => {
            const link = input.links.get(`${row.recordKey}|${p.label}`);
            return link ? [link] : [];
          }),
          quotes: row.body.quotes.map((q) => ({
            text: q.text,
            lang: q.lang,
            translation: q.translation ? localized(q.translation, locale) : null,
          })),
          confidence: row.body.confidence,
          confidenceNote: localized(row.body.confidenceNote, locale),
          open: row.body.open ? localized(row.body.open, locale) : null,
          settled: row.status === "settled",
          codedBy: row.body.codedBy,
          recordKey: row.recordKey,
        },
        enforcement,
      };
    });
    if (!cells.some((c) => c.coding)) continue;
    const coded = cells.flatMap((c) =>
      c.coding ? [{ item: { slugPath: c.slugPath, name: c.name }, value: c.coding.value }] : [],
    );
    const order = coded.length >= 2 ? freerOrder(rubric, coded) : null;
    topics.push({
      key: rubric.key,
      label: localized(rubric.label, locale),
      question: localized(rubric.question, locale),
      scale: rubric.scale.map((p) => ({
        value: p.value,
        label: localized(p.label, locale),
        definition: localized(p.definition, locale),
      })),
      freer: rubric.freer ?? null,
      cells,
      order: order?.map((o) => ({ ...o.item, value: o.value, rank: o.rank })) ?? null,
      wanted: input.wanted.get(rubric.key) ?? null,
      author: cite(rubric.author, locale),
    });
  }
  return topics.sort((a, b) => Number(b.freer !== null) - Number(a.freer !== null));
}

/** Where a provision is read: Solon's law page when it holds the act, else the act's own address or the first page cited. */
function provisionLink(
  label: string,
  act: ActRef,
  actId: string | null,
  provision: string | null,
  fallback: string | undefined,
): LawLink | null {
  if (actId) {
    const href = provision
      ? `/law/${actId}?at=${encodeURIComponent(provision)}#${provision}`
      : `/law/${actId}`;
    return { label, href, inSolon: true };
  }
  if (act.scheme === "official_url") return { label, href: act.value, inSolon: false };
  return fallback ? { label, href: fallback, inSolon: false } : null;
}

/** The law topics for the places compared, from the records Solon holds. */
export async function loadLawTopics(
  db: Database,
  config: PlacesConfig,
  columns: readonly CompareColumn[],
  locale: string,
): Promise<LawTopic[]> {
  if (columns.length === 0) return [];
  const [codings, records] = await Promise.all([
    loadAssessments(
      db,
      config,
      RUBRICS.map((r) => r.key),
      locale,
    ),
    currentRecords(db, { kinds: ["enforcement"] }),
  ]);
  const links = new Map<string, LawLink>();
  for (const row of codings) {
    for (const [i, p] of row.body.provisions.entries()) {
      // loadAssessments has looked each act up already: null means the register does not hold it.
      const actId = row.provisions[i]?.actId ?? null;
      const link = provisionLink(p.label, p.act, actId, p.provision, row.body.evidence[0]?.url);
      if (link) links.set(`${row.recordKey}|${p.label}`, link);
    }
  }
  const wanted = new Map<string, string>();
  for (const dimension of DIMENSIONS) {
    const text = dimension.layers.de_facto.wanted;
    // A dimension's words are about its topics together; on one topic they fit only when it is the only one.
    if (!text || dimension.layers.de_jure.rubrics.length !== 1) continue;
    for (const key of dimension.layers.de_jure.rubrics) wanted.set(key, localized(text, locale));
  }
  return lawTopicsView({
    columns,
    rubrics: RUBRICS,
    codings,
    links,
    enforcement: records.flatMap((r) =>
      r.jurisdictionId
        ? [
            {
              recordKey: r.recordKey,
              jurisdictionId: r.jurisdictionId,
              body: r.body as EnforcementBody,
            },
          ]
        : [],
    ),
    wanted,
    locale,
  });
}
