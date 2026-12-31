/**
 * The checks of a draft or a programme, with what they read loaded: the
 * drafts' text as held now, the place's recorded names, the content recorded
 * for it and its own held figures. Derived on every read; nothing is stored.
 */
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import {
  CAPACITY_SIGNALS,
  OUTSIDE_DEPENDENCIES,
  STANDING_OBSTACLES,
  type ReadSource,
} from "@/lib/config/law/reform";
import { vocabularyOf } from "@/lib/config/law/vocabulary";
import { placesConfig } from "@/lib/config/places";
import { CONTESTS } from "@/lib/config/places/contested";
import { servingFor } from "@/lib/config/places/serving";
import type { TaskText } from "@/lib/config/services/types";
import type { Database } from "@/lib/db/client";
import { facts, jurisdictionIdentifiers, sources } from "@/lib/db/places-schema";
import { placePathOf } from "@/lib/law/adopt/target";
import { loadVocabulary } from "@/lib/law/adopt/vocabulary";
import { loadAmendment, provisionsInForce, type AmendmentView } from "@/lib/law/amend/store";
import { publishesModels } from "@/lib/law/models/sync";
import { authorityOf } from "@/lib/law/places";
import { localized } from "@/lib/places/place-view";
import { figureSource } from "@/lib/statistics/source";
import {
  checkBodies,
  checkCapacity,
  checkOutside,
  checkReferences,
  checkStanding,
  type CheckedDraft,
  type CheckResult,
  type HeldFigure,
} from "./checks";

/**
 * One draft as the checks read it, from the amendment as loaded. `at` is the
 * revision the view was loaded at (a programme names one); the latest without.
 */
export async function checkedDraft(
  db: Database,
  view: AmendmentView,
  at?: number,
): Promise<CheckedDraft> {
  const revision = view.revisions.find((r) => r.revision === at) ?? view.revisions.at(-1)!;
  const whole = view.adoptedFor !== null;
  const lang = revision.lang;
  return {
    id: view.id,
    title: revision.title,
    lang,
    whole,
    changes: revision.changes,
    now: await provisionsInForce(db, view.actId, lang),
    amended: view.amended,
    // A collection of model texts has no bodies of its own to leave behind.
    modelVocabulary:
      whole && !publishesModels(view.authority) ? await loadVocabulary(view.authority, lang) : null,
  };
}

/** Whether more than one authority holds the place to be its own, by the atlas's record. */
export const isClaimed = (authority: string): boolean =>
  CONTESTS.some((contest) => contest.sides.some((side) => side.lawAuthority === authority));

/** The latest held value of each of these measures for the authority's own place. */
async function heldFigures(
  db: Database,
  authority: string,
  metricKeys: readonly string[],
  locale: string,
): Promise<Map<string, HeldFigure>> {
  const out = new Map<string, HeldFigure>();
  const place = authorityOf(authority)?.place;
  if (!place || metricKeys.length === 0) return out;
  const rows = await db
    .select({
      metric: facts.metricKey,
      value: facts.valueNumeric,
      from: facts.validFrom,
      source: sources.sourceKey,
    })
    .from(facts)
    .innerJoin(sources, eq(sources.id, facts.sourceId))
    .innerJoin(
      jurisdictionIdentifiers,
      and(
        eq(jurisdictionIdentifiers.jurisdictionId, facts.jurisdictionId),
        eq(jurisdictionIdentifiers.scheme, place.scheme),
        eq(jurisdictionIdentifiers.value, place.value),
        isNull(jurisdictionIdentifiers.supersededAt),
      ),
    )
    .where(
      and(
        inArray(facts.metricKey, [...metricKeys]),
        isNull(facts.supersededAt),
        isNull(facts.variant),
        isNotNull(facts.valueNumeric),
      ),
    )
    .orderBy(desc(facts.validFrom));
  for (const row of rows) {
    if (out.has(row.metric)) continue; // newest first
    const metric = placesConfig.metrics.find((m) => m.key === row.metric);
    if (!metric) continue;
    out.set(row.metric, {
      metric: row.metric,
      name: localized(metric.label, locale),
      value: Number(row.value),
      year: Number(String(row.from).slice(0, 4)),
      unit: metric.unit,
      ...figureSource(placesConfig, metric, row.source, place.value),
    });
  }
  return out;
}

/** What each side's law can punish for taking part, as the atlas records it: standing obstacles too. */
async function servingObstacles(db: Database, authority: string) {
  const path = await placePathOf(db, authority);
  const serving = path ? servingFor(path) : null;
  if (!serving) return [];
  return serving.sides.flatMap((side, s) =>
    side.risks.map((risk, r) => ({
      key: `risk-${s}-${r}`,
      text: risk.text as TaskText,
      sources: risk.sources.map((source): ReadSource => ({ ...source, readOn: serving.readOn })),
    })),
  );
}

export interface ChecksReport {
  results: CheckResult[];
  /** The drafts the checks read, by id, so a finding can name its draft. */
  titles: Map<string, string>;
}

/** Every check of these drafts for a place. */
export async function runChecks(
  db: Database,
  authority: string,
  views: readonly { view: AmendmentView; at?: number }[],
  locale: string,
): Promise<ChecksReport> {
  const drafts: CheckedDraft[] = [];
  for (const { view, at } of views) drafts.push(await checkedDraft(db, view, at));
  const langs = [...new Set(drafts.map((d) => d.lang))];
  // The place's names in each language its drafts are written in; one is enough to carry the terms.
  const vocabularies = await Promise.all(langs.map((lang) => loadVocabulary(authority, lang)));
  const place = vocabularies[0]
    ? {
        authority,
        terms: [
          ...new Map(
            vocabularies.flatMap((v) => v?.terms ?? []).map((term) => [term.key, term]),
          ).values(),
        ],
      }
    : null;
  const recorded = vocabularyOf(authority);
  const figures = await heldFigures(
    db,
    authority,
    CAPACITY_SIGNALS.flatMap((s) => s.metrics),
    locale,
  );
  const claimed = isClaimed(authority);
  const standing = checkStanding(claimed, [
    ...(STANDING_OBSTACLES[authority] ?? []),
    ...(claimed ? await servingObstacles(db, authority) : []),
  ]);
  return {
    results: [
      checkReferences(drafts),
      checkBodies(drafts, recorded ? place : null, recorded?.source),
      checkOutside(drafts, OUTSIDE_DEPENDENCIES[authority]),
      checkCapacity(drafts, CAPACITY_SIGNALS, figures),
      ...(standing ? [standing] : []),
    ],
    titles: new Map(drafts.map((d) => [d.id, d.title])),
  };
}

/** The checks of the drafts a programme holds, each read at the revision it names. */
export async function runProgrammeChecks(
  db: Database,
  authority: string,
  items: readonly { amendment: string; revision: number }[],
  locale: string,
): Promise<ChecksReport & { views: AmendmentView[] }> {
  const views: AmendmentView[] = [];
  const held: number[] = [];
  for (const item of items) {
    const view = await loadAmendment(db, item.amendment, item.revision);
    if (!view) continue;
    views.push(view);
    held.push(item.revision);
  }
  const report = await runChecks(
    db,
    authority,
    views.map((view, i) => ({ view, at: held[i] })),
    locale,
  );
  return { ...report, views };
}
