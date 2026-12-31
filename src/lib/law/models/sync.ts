/**
 * Writes the model texts held in this repository into the law tables
 * (design: docs/design/2026-12-reform-programme.md, "Templates are acts").
 *
 * They enter the way every publisher's law does: the register lists the acts
 * (src/lib/law/register/import.ts), then each text is stored as a version with
 * its provisions (src/lib/law/text/store.ts), the bytes kept under their hash.
 * A text already held with the same words is left alone, so this runs at every
 * start and writes nothing the second time. A changed wording is a new version
 * from the day it names; drafts written against the old one then say so, as
 * drafts do when any law moves under them.
 */
import { and, eq, inArray, isNull } from "drizzle-orm";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import {
  MODEL_TEXTS_REGISTER,
  modelByIdentity,
  modelIdentity,
  type ModelText,
} from "@/lib/config/law/models";
import { LICENCES } from "@/lib/config/places/licences";
import type { Database } from "@/lib/db/client";
import { legalActIdentifiers, legalActVersions, legalActs } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import { canonicalJson } from "@/lib/domain/canonical";
import { sha256Hex, type SnapshotStore } from "@/lib/places/importer/snapshots";
import { importRegister } from "../register/import";
import { storeVersion } from "../text/store";

export const MODEL_TEXT_IMPORTER_VERSION = "law-text-model-1";

export interface ModelSyncReport {
  /** Texts written now: new, or with changed words. */
  stored: string[];
  unchanged: number;
  problems: string[];
}

type Reader = Pick<Database, "select">;

/** The bytes kept for a text: its words and nothing else, canonically, so the same words are the same bytes. */
export const modelBytes = (text: ModelText): Uint8Array =>
  new TextEncoder().encode(
    canonicalJson({
      title: text.title,
      lang: text.lang,
      provisions: text.provisions.map(({ path, heading, text: words }) => ({
        path,
        heading,
        text: words,
      })),
    }),
  );

/** What a text may not be: for another kind of authority, under a licence outside the policy. */
function refused(text: ModelText): string | null {
  if (!LAW_AUTHORITIES.find((a) => a.key === text.authority)?.models) {
    return `${text.authority} does not publish model texts`;
  }
  if (!LICENCES.some((l) => l.spdx === text.licenceSpdx)) {
    return `licence ${text.licenceSpdx} is not in the policy`;
  }
  return null;
}

/** The act each model text is, by its identity, with the hash of the words in force. */
async function held(db: Reader, texts: readonly ModelText[]) {
  const langOf = new Map(texts.map((t) => [modelIdentity(t), t.lang]));
  const identities = [...langOf.keys()];
  if (identities.length === 0) return new Map<string, { actId: string; sha: string | null }>();
  const rows = await db
    .select({
      identity: legalActIdentifiers.value,
      actId: legalActIdentifiers.actId,
      lang: legalActVersions.lang,
      sha: sources.contentSha256,
    })
    .from(legalActIdentifiers)
    .leftJoin(
      legalActVersions,
      and(
        eq(legalActVersions.actId, legalActIdentifiers.actId),
        isNull(legalActVersions.inForceTo),
      ),
    )
    .leftJoin(sources, eq(sources.id, legalActVersions.sourceId))
    .where(
      and(
        eq(legalActIdentifiers.scheme, MODEL_TEXTS_REGISTER.identityScheme),
        inArray(legalActIdentifiers.value, identities),
        isNull(legalActIdentifiers.supersededAt),
      ),
    );
  const out = new Map<string, { actId: string; sha: string | null }>();
  for (const row of rows) {
    const wanted = langOf.get(row.identity);
    const seen = out.get(row.identity);
    if (!seen || (row.lang === wanted && row.sha)) {
      out.set(row.identity, { actId: row.actId, sha: row.lang === wanted ? row.sha : null });
    }
  }
  return out;
}

export async function syncModelTexts(
  db: Database,
  texts: readonly ModelText[],
  options: { snapshots: SnapshotStore; now?: Date },
): Promise<ModelSyncReport> {
  const report: ModelSyncReport = { stored: [], unchanged: 0, problems: [] };
  const accepted = texts.filter((text) => {
    const why = refused(text);
    if (why) report.problems.push(`${text.ref}: ${why}`);
    return !why;
  });
  let known = await held(db, accepted);
  const current = (text: ModelText) =>
    known.get(modelIdentity(text))?.sha === sha256Hex(modelBytes(text));
  if (accepted.every(current)) {
    report.unchanged = accepted.length;
    return report;
  }

  // The register first: which acts exist, under which title. An unchanged list writes nothing.
  const rows = accepted.map((text) => ({
    authority: text.authority,
    kind: text.kind,
    // A template is in force nowhere, and that is a statement, not a gap.
    inForce: false,
    statusStated: true,
    title: text.title,
    locale: text.lang,
    identity: { scheme: MODEL_TEXTS_REGISTER.identityScheme, value: modelIdentity(text) },
    systematicNumber: null,
  }));
  const listed = await importRegister(db, {
    register: MODEL_TEXTS_REGISTER,
    read: () => ({ rows, skipped: [] }),
    bytes: new TextEncoder().encode(canonicalJson(rows)),
    url: null,
    retrievedAt: options.now ?? new Date(),
    snapshots: options.snapshots,
  });
  if (listed.status !== "applied") {
    report.problems.push(...listed.problems.map((p) => `register: ${p}`));
    return report;
  }
  known = await held(db, accepted);

  for (const text of accepted) {
    const act = known.get(modelIdentity(text));
    if (!act) {
      report.problems.push(`${text.ref}: not in the register after it was listed`);
      continue;
    }
    if (current(text)) {
      report.unchanged += 1;
      continue;
    }
    try {
      await storeVersion(
        db,
        options.snapshots,
        {
          actId: act.actId,
          lang: text.lang,
          inForceFrom: text.written,
          dateBasis: "publisher",
          status: "authentic",
          format: "json",
          bytes: modelBytes(text),
          // The text has no page of its own to cite: it is held in this repository.
          url: "",
          provisions: text.provisions.map((p) => ({
            path: p.path,
            heading: p.heading,
            text: p.text,
          })),
          source: {
            key: MODEL_TEXTS_REGISTER.key,
            licenceSpdx: text.licenceSpdx,
            importerVersion: MODEL_TEXT_IMPORTER_VERSION,
          },
        },
        false,
      );
      report.stored.push(text.ref);
    } catch (error) {
      // The same day twice: a changed wording needs a new `written` day.
      report.problems.push(`${text.ref}: ${error instanceof Error ? error.message : error}`);
    }
  }
  return report;
}

/** The model text an act is, when it is one: by the identity the register gave it. */
export async function modelTextOf(db: Reader, actId: string): Promise<ModelText | null> {
  const [row] = await db
    .select({ value: legalActIdentifiers.value })
    .from(legalActIdentifiers)
    .innerJoin(legalActs, eq(legalActs.id, legalActIdentifiers.actId))
    .where(
      and(
        eq(legalActIdentifiers.actId, actId),
        eq(legalActIdentifiers.scheme, MODEL_TEXTS_REGISTER.identityScheme),
        isNull(legalActIdentifiers.supersededAt),
      ),
    )
    .limit(1);
  return row ? modelByIdentity(row.value) : null;
}

/** The act ids of the model texts held, in the order of the configuration; a text not yet written is left out. */
export async function modelActs(
  db: Reader,
  texts: readonly ModelText[],
): Promise<{ text: ModelText; actId: string }[]> {
  const known = await held(db, texts);
  return texts.flatMap((text) => {
    const act = known.get(modelIdentity(text));
    return act?.sha ? [{ text, actId: act.actId }] : [];
  });
}

/** Whether an authority publishes model texts rather than law. */
export const publishesModels = (authority: string): boolean =>
  LAW_AUTHORITIES.some((a) => a.key === authority && a.models);
