/**
 * Drafts made from a model: an act of one place, as amended by a list of
 * changes, proposed for another (design: docs/design/2026-12-law-as-model.md).
 *
 * There is no second engine here. A draft is an amendment of the model act
 * (src/lib/law/amend/store.ts files, revises, supports and chains it) with
 * one row that says where it is proposed. This file adds only what a draft
 * has beyond an amendment: the lists it appears in, and its misfits, which
 * are derived on every read.
 */
import { and, asc, eq, isNull } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { legalActNames, legalActs } from "@/lib/db/law-schema";
import {
  fileAmendment,
  listAmendments,
  loadAmendment,
  provisionsInForce,
  type AmendmentSummary,
  type AmendmentView,
  type FileInput,
} from "@/lib/law/amend/store";
import type { AmendedProvision } from "@/lib/law/amend/changes";
import { findMisfits, type DraftProvision, type MisfitReport, type Vocabulary } from "./misfits";
import { loadVocabulary } from "./vocabulary";

type Reader = Pick<Database, "select">;

/** File a draft for another place (revision 1), or a variant of another's revision. */
export function fileAdoption(
  db: Database,
  input: Omit<FileInput, "adoptFor"> & { forAuthority: string; replacesActId?: string | null },
) {
  const { forAuthority, replacesActId, ...rest } = input;
  return fileAmendment(db, { ...rest, adoptFor: { authority: forAuthority, replacesActId } });
}

/** The draft's provisions as they read now: the model's, with the changes, without what was removed. */
export function draftText(amended: readonly AmendedProvision[]): DraftProvision[] {
  return amended.flatMap((p, i) =>
    p.status === "repealed" ? [] : [{ id: p.path ?? `new-${i}`, heading: p.heading, text: p.text }],
  );
}

/** The two authorities' names in the language of a text: what the check reads. */
export async function vocabulariesFor(lang: string, modelAuthority: string, forAuthority: string) {
  const [model, target] = await Promise.all([
    loadVocabulary(modelAuthority, lang),
    loadVocabulary(forAuthority, lang),
  ]);
  return { model, target };
}

/** What a text of the model's still names that the target does not have, in the text's language. */
export async function misfitsOf(
  provisions: readonly DraftProvision[],
  lang: string,
  modelAuthority: string,
  forAuthority: string,
): Promise<MisfitReport> {
  return findMisfits({
    provisions,
    lang,
    ...(await vocabulariesFor(lang, modelAuthority, forAuthority)),
  });
}

export interface AdoptionView extends AmendmentView {
  adoptedFor: { authority: string; replaces: string | null };
  /** The names the latest revision's text still carries; derived now, never stored. */
  misfits: MisfitReport;
  /** What the names were read with, so a page can read a text again as a person changes it. */
  vocabulary: { model: Vocabulary | null; target: Vocabulary | null };
}

/** One draft with everything an amendment has, and its misfits. Null for an ordinary amendment. */
export async function loadAdoption(db: Reader, id: string): Promise<AdoptionView | null> {
  const amendment = await loadAmendment(db, id);
  if (!amendment?.adoptedFor) return null;
  const lang = amendment.revisions.at(-1)!.lang;
  const vocabulary = await vocabulariesFor(
    lang,
    amendment.authority,
    amendment.adoptedFor.authority,
  );
  return {
    ...amendment,
    adoptedFor: amendment.adoptedFor,
    misfits: findMisfits({ provisions: draftText(amendment.amended), lang, ...vocabulary }),
    vocabulary,
  };
}

/**
 * What using an act as a model for an authority would start from: the names
 * its text in force carries, before anyone has changed a word.
 */
export async function previewAdoption(
  db: Reader,
  input: { actId: string; lang: string; forAuthority: string },
): Promise<{ provisions: number; misfits: MisfitReport } | null> {
  const [act] = await db
    .select({ authority: legalActs.authority })
    .from(legalActs)
    .where(eq(legalActs.id, input.actId))
    .limit(1);
  if (!act) return null;
  const provisions = await provisionsInForce(db, input.actId, input.lang);
  return {
    provisions: provisions.length,
    misfits: await misfitsOf(
      provisions.map((p) => ({ id: p.path, heading: p.heading, text: p.text })),
      input.lang,
      act.authority,
      input.forAuthority,
    ),
  };
}

export interface AdoptionSummary extends AmendmentSummary {
  adoptedFor: string;
}

/**
 * Drafts by their model act ("used as a model for") or by the authority they
 * are proposed for ("proposed here, modelled on"), newest first. Never ranked.
 */
export async function listAdoptions(
  db: Reader,
  filter: { modelActId?: string; forAuthority?: string; limit?: number },
): Promise<AdoptionSummary[]> {
  const rows = await listAmendments(db, {
    drafts: true,
    actId: filter.modelActId,
    forAuthority: filter.forAuthority,
    limit: filter.limit,
  });
  return rows.flatMap((row) => (row.adoptedFor ? [{ ...row, adoptedFor: row.adoptedFor }] : []));
}

/**
 * The acts in force of one kind that an authority has, with their titles: what
 * a draft could be said to take the place of. Empty when Solon holds none.
 */
export async function actsItCouldReplace(
  db: Reader,
  authority: string,
  kind: string,
  limit = 12,
): Promise<{ id: string; title: string }[]> {
  const rows = await db
    .select({ id: legalActs.id, title: legalActNames.text })
    .from(legalActs)
    .innerJoin(
      legalActNames,
      and(
        eq(legalActNames.actId, legalActs.id),
        eq(legalActNames.kind, "title"),
        isNull(legalActNames.supersededAt),
      ),
    )
    .where(and(eq(legalActs.authority, authority), eq(legalActs.kind, kind), legalActs.inForce))
    .orderBy(asc(legalActNames.text))
    .limit(limit);
  return rows;
}

/** Whether Solon holds any act of the authority: what the draft can be set beside. */
export async function holdsLawOf(db: Reader, authority: string): Promise<boolean> {
  const [row] = await db
    .select({ id: legalActs.id })
    .from(legalActs)
    .where(eq(legalActs.authority, authority))
    .limit(1);
  return Boolean(row);
}
