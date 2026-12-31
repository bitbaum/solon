/**
 * Reform programmes in the database: filing, revising, variants, support as
 * one, reading, lists (design: docs/design/2026-12-reform-programme.md).
 *
 * A programme has one table, its revisions. Everything else is the amendment
 * engine's: its items are amendment revisions, support for it is support rows
 * on those revisions written in one transaction, its filings and the
 * declarations of support are events in the same hash chain, and its counts
 * and its status are derived on every read.
 */
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import type { Database } from "@/lib/db/client";
import {
  lawAdoptions,
  lawAmendmentEvents,
  lawAmendmentRevisions,
  lawAmendmentSupports,
  lawAmendments,
  lawProgrammeRevisions,
  type LawProgrammeRevision,
} from "@/lib/db/amendments-schema";
import type { Actor } from "@/lib/domain/proof";
import { namesOn } from "@/lib/law/amend/pseudonym";
import {
  AmendmentError,
  FILINGS_PER_HOUR,
  appendEvent,
  checkSupport,
  ensureWithinRate,
  verifySigned,
  writeSupport,
} from "@/lib/law/amend/store";
import { countSupport, type SupportCount, type SupportKind } from "@/lib/law/amend/support";
import {
  PROGRAMME_LIMITS,
  countProgrammeSupport,
  programmeHash,
  programmeMessage,
  type DeclaredSupport,
  type ProgrammeContent,
  type ProgrammeItem,
  type ProgrammeSupportCount,
} from "./hash";

type Reader = Pick<Database, "select">;

const proofOf = (actor: Actor) => (actor.via === "key" ? "BIP137" : "ACCOUNT");
const UUID = /^[0-9a-f-]{36}$/;
/** The rate limit's bucket: a programme's revisions are counted apart from amendments, at the same number. */
const RATE_BUCKET = "programme:";
export { FILINGS_PER_HOUR };

/** An item as a person names it: the draft, optionally the revision (the latest otherwise), a note. */
export interface ItemInput {
  amendment: string;
  revision?: number;
  note?: string;
}

export interface ProgrammeInput {
  /** The programme's id, chosen by the client so a signer can name it in what they sign. */
  id: string;
  actor: Actor;
  authority: string;
  title: string;
  aim: string;
  items: readonly ItemInput[];
  /** The programme revision this one starts from, when it is a variant. */
  forkOf?: string;
}

function validateWords(title: string, aim: string): { title: string; aim: string } {
  const cleanTitle = title.trim();
  const cleanAim = aim.replace(/\s+/g, " ").trim();
  if (cleanTitle.length === 0 || cleanTitle.length > PROGRAMME_LIMITS.title) {
    throw new AmendmentError(400, `a title of 1 to ${PROGRAMME_LIMITS.title} characters`);
  }
  if (cleanAim.length === 0 || cleanAim.length > PROGRAMME_LIMITS.aim) {
    throw new AmendmentError(400, `an aim of 1 to ${PROGRAMME_LIMITS.aim} characters`);
  }
  return { title: cleanTitle, aim: cleanAim };
}

/**
 * The items as the programme will hold them: each draft exists, is a draft for
 * this authority (a change to its own law, or a draft made from a model and
 * proposed for it), appears once, and is pinned to one revision's hash.
 */
export async function resolveItems(
  db: Reader,
  authority: string,
  inputs: readonly ItemInput[],
): Promise<ProgrammeItem[]> {
  if (inputs.length > PROGRAMME_LIMITS.items) {
    throw new AmendmentError(400, `at most ${PROGRAMME_LIMITS.items} drafts in one programme`);
  }
  const ids = inputs.map((i) => i.amendment);
  if (ids.some((id) => !UUID.test(id))) throw new AmendmentError(400, "an item names a draft id");
  if (new Set(ids).size !== ids.length) {
    throw new AmendmentError(400, "a draft is in a programme once");
  }
  if (ids.length === 0) return [];
  const [amendments, revisions] = await Promise.all([
    db
      .select({
        id: lawAmendments.id,
        authority: lawAmendments.authority,
        adoptedFor: lawAdoptions.forAuthority,
      })
      .from(lawAmendments)
      .leftJoin(lawAdoptions, eq(lawAdoptions.amendmentId, lawAmendments.id))
      .where(inArray(lawAmendments.id, ids)),
    db
      .select({
        amendmentId: lawAmendmentRevisions.amendmentId,
        revision: lawAmendmentRevisions.revision,
        contentHash: lawAmendmentRevisions.contentHash,
      })
      .from(lawAmendmentRevisions)
      .where(inArray(lawAmendmentRevisions.amendmentId, ids))
      .orderBy(asc(lawAmendmentRevisions.revision)),
  ]);
  return inputs.map((input) => {
    const amendment = amendments.find((a) => a.id === input.amendment);
    if (!amendment) throw new AmendmentError(404, "no such draft");
    if ((amendment.adoptedFor ?? amendment.authority) !== authority) {
      throw new AmendmentError(400, "a draft in a programme is a draft for the programme's place");
    }
    const own = revisions.filter((r) => r.amendmentId === input.amendment);
    const revision = input.revision ? own.find((r) => r.revision === input.revision) : own.at(-1);
    if (!revision) throw new AmendmentError(404, "no such revision of a draft");
    const note = input.note?.replace(/\s+/g, " ").trim();
    if (note && note.length > PROGRAMME_LIMITS.note) {
      throw new AmendmentError(400, `a note of at most ${PROGRAMME_LIMITS.note} characters`);
    }
    return {
      amendment: input.amendment,
      revision: revision.revision,
      contentHash: revision.contentHash,
      ...(note ? { note } : {}),
    };
  });
}

/** The row's content as it is hashed. */
const contentOf = (
  row: Pick<LawProgrammeRevision, "authority" | "title" | "aim" | "items">,
): ProgrammeContent => ({
  authority: row.authority,
  title: row.title,
  aim: row.aim,
  items: row.items as ProgrammeItem[],
});

/** File a new programme (revision 1), or a variant of another programme's revision. */
export async function fileProgramme(db: Database, input: ProgrammeInput) {
  if (!UUID.test(input.id)) throw new AmendmentError(400, "the id is a UUID");
  const authority = LAW_AUTHORITIES.find((a) => a.key === input.authority);
  if (!authority) {
    throw new AmendmentError(400, "the place it is for is not a known authority key");
  }
  if (authority.models) {
    throw new AmendmentError(400, "a programme is for a place, not for a collection of texts");
  }
  const words = validateWords(input.title, input.aim);
  const items = await resolveItems(db, input.authority, input.items);
  const content: ProgrammeContent = { authority: input.authority, ...words, items };
  const contentHash = programmeHash(content);
  verifySigned(input.actor, () =>
    programmeMessage({
      act: "file",
      programmeId: input.id,
      revision: 1,
      contentHash,
      address: input.actor.via === "key" ? input.actor.address : "",
    }),
  );
  const [author] = namesOn(input.actor, input.id);
  ensureWithinRate(input.actor, Date.now(), RATE_BUCKET);
  return db.transaction(async (tx) => {
    if (input.forkOf) {
      const [parent] = await tx
        .select({ id: lawProgrammeRevisions.id })
        .from(lawProgrammeRevisions)
        .where(eq(lawProgrammeRevisions.id, input.forkOf))
        .limit(1);
      if (!parent) throw new AmendmentError(404, "no such programme revision to start from");
    }
    const [existing] = await tx
      .select({ id: lawProgrammeRevisions.id })
      .from(lawProgrammeRevisions)
      .where(eq(lawProgrammeRevisions.programmeId, input.id))
      .limit(1);
    if (existing) throw new AmendmentError(409, "a programme with this id exists");
    const [row] = await tx
      .insert(lawProgrammeRevisions)
      .values({
        programmeId: input.id,
        revision: 1,
        ...content,
        contentHash,
        author,
        proof: proofOf(input.actor),
        signature: input.actor.via === "key" ? input.actor.signature : null,
        forkedFromRevisionId: input.forkOf ?? null,
      })
      .returning({ id: lawProgrammeRevisions.id });
    await appendEvent(tx, {
      type: input.forkOf ? "programme_forked" : "programme_filed",
      amendmentId: input.id,
      payload: {
        revision: 1,
        contentHash,
        authority: input.authority,
        author,
        proof: proofOf(input.actor),
        forkOf: input.forkOf ?? null,
      },
    });
    return { id: input.id, revisionId: row!.id, revision: 1, contentHash };
  });
}

/** The first and the latest revision of a programme; null when there is none. */
async function endsOf(db: Reader, programmeId: string) {
  const rows = await db
    .select()
    .from(lawProgrammeRevisions)
    .where(eq(lawProgrammeRevisions.programmeId, programmeId))
    .orderBy(asc(lawProgrammeRevisions.revision));
  const first = rows[0];
  const latest = rows.at(-1);
  return first && latest ? { first, latest, rows } : null;
}

/**
 * The author files the next revision: the same programme, with these words
 * and these items. `items` unset keeps the list and `title`/`aim` unset keep
 * the words, so adding one draft is one call.
 */
export async function reviseProgramme(
  db: Database,
  input: {
    programmeId: string;
    actor: Actor;
    title?: string;
    aim?: string;
    items?: readonly ItemInput[];
  },
) {
  const ends = await endsOf(db, input.programmeId);
  if (!ends) throw new AmendmentError(404, "no such programme");
  const { first, latest } = ends;
  if (!namesOn(input.actor, first.programmeId).includes(first.author)) {
    throw new AmendmentError(
      403,
      "only its author revises a programme; anyone may make a variant of it",
    );
  }
  const words = validateWords(input.title ?? latest.title, input.aim ?? latest.aim);
  const items = input.items
    ? await resolveItems(db, first.authority, input.items)
    : (latest.items as ProgrammeItem[]);
  const content: ProgrammeContent = { authority: first.authority, ...words, items };
  const contentHash = programmeHash(content);
  if (contentHash === latest.contentHash) {
    throw new AmendmentError(409, "the programme already says this");
  }
  ensureWithinRate(input.actor, Date.now(), RATE_BUCKET);
  return db.transaction(async (tx) => {
    const [last] = await tx
      .select({ revision: lawProgrammeRevisions.revision })
      .from(lawProgrammeRevisions)
      .where(eq(lawProgrammeRevisions.programmeId, first.programmeId))
      .orderBy(desc(lawProgrammeRevisions.revision))
      .limit(1);
    const next = (last?.revision ?? 0) + 1;
    verifySigned(input.actor, () =>
      programmeMessage({
        act: "file",
        programmeId: first.programmeId,
        revision: next,
        contentHash,
        address: input.actor.via === "key" ? input.actor.address : "",
      }),
    );
    const [row] = await tx
      .insert(lawProgrammeRevisions)
      .values({
        programmeId: first.programmeId,
        revision: next,
        ...content,
        contentHash,
        author: first.author,
        proof: proofOf(input.actor),
        signature: input.actor.via === "key" ? input.actor.signature : null,
      })
      .returning({ id: lawProgrammeRevisions.id });
    await appendEvent(tx, {
      type: "programme_revised",
      amendmentId: first.programmeId,
      payload: {
        revision: next,
        contentHash,
        author: first.author,
        proof: proofOf(input.actor),
      },
    });
    return { id: first.programmeId, revisionId: row!.id, revision: next, contentHash };
  });
}

/**
 * Adds one draft at its latest revision, or moves a draft already in the
 * programme to its latest revision; the rest of the list stays as it is.
 */
export async function addItem(
  db: Database,
  input: { programmeId: string; actor: Actor; amendment: string; note?: string },
) {
  const ends = await endsOf(db, input.programmeId);
  if (!ends) throw new AmendmentError(404, "no such programme");
  const held = ends.latest.items as ProgrammeItem[];
  const kept = held.map((item) =>
    item.amendment === input.amendment
      ? { amendment: item.amendment, note: input.note ?? item.note }
      : item,
  );
  const items = held.some((item) => item.amendment === input.amendment)
    ? kept
    : [...kept, { amendment: input.amendment, note: input.note }];
  return reviseProgramme(db, { programmeId: input.programmeId, actor: input.actor, items });
}

/** The events that declare support for a programme revision as one, oldest first. */
async function declarationsOf(
  db: Reader,
  programmeId: string,
  revision: number,
): Promise<DeclaredSupport[]> {
  const events = await db
    .select({ payload: lawAmendmentEvents.payload })
    .from(lawAmendmentEvents)
    .where(
      and(
        eq(lawAmendmentEvents.amendmentId, programmeId),
        eq(lawAmendmentEvents.type, "programme_supported"),
      ),
    )
    .orderBy(asc(lawAmendmentEvents.seq));
  return events.flatMap(({ payload }) => {
    const p = payload as {
      revision: number;
      supporter: string;
      proof: "ACCOUNT" | "BIP137";
      items: { amendment: string; supporter: string }[];
    };
    return p.revision === revision
      ? [
          {
            supporter: p.supporter,
            proof: p.proof,
            names: Object.fromEntries(p.items.map((i) => [i.amendment, i.supporter])),
          },
        ]
      : [];
  });
}

/** The revision row of each item of a programme revision, by amendment id. */
async function itemRevisions(db: Reader, items: readonly ProgrammeItem[]) {
  if (items.length === 0) return new Map<string, { id: string; contentHash: string }>();
  const rows = await db
    .select({
      id: lawAmendmentRevisions.id,
      amendmentId: lawAmendmentRevisions.amendmentId,
      revision: lawAmendmentRevisions.revision,
      contentHash: lawAmendmentRevisions.contentHash,
    })
    .from(lawAmendmentRevisions)
    .where(
      inArray(
        lawAmendmentRevisions.amendmentId,
        items.map((i) => i.amendment),
      ),
    );
  return new Map(
    items.flatMap((item) => {
      const row = rows.find(
        (r) => r.amendmentId === item.amendment && r.revision === item.revision,
      );
      return row ? [[item.amendment, { id: row.id, contentHash: row.contentHash }] as const] : [];
    }),
  );
}

export interface ItemSupport {
  /** The item's own count: everybody whose latest row on that revision is a support. */
  own: SupportCount;
}

/**
 * Who stands where on a programme revision: each item's own count, and the
 * count of people who support all of it. Both are read from the support rows
 * as they are now; nothing about a programme's support is stored but the
 * declaration that named a person's standing on each item.
 */
export async function supportOf(
  db: Reader,
  programmeId: string,
  revision: number,
  items: readonly ProgrammeItem[],
): Promise<{ all: ProgrammeSupportCount; items: Map<string, SupportCount> }> {
  const revisions = await itemRevisions(db, items);
  const ids = [...revisions.values()].map((r) => r.id);
  const rows = ids.length
    ? await db
        .select()
        .from(lawAmendmentSupports)
        .where(inArray(lawAmendmentSupports.revisionId, ids))
    : [];
  const typed = rows.map((r) => ({
    ...r,
    kind: r.kind as SupportKind,
    proof: r.proof as "ACCOUNT" | "BIP137",
  }));
  // Each person's latest row on each item revision.
  const latest = new Map<string, (typeof typed)[number]>();
  for (const row of typed) {
    const key = `${row.revisionId}\n${row.supporter}`;
    const seen = latest.get(key);
    if (!seen || row.recordedAt.getTime() >= seen.recordedAt.getTime()) latest.set(key, row);
  }
  const stands = (amendment: string, name: string) =>
    latest.get(`${revisions.get(amendment)?.id}\n${name}`)?.kind === "support";
  return {
    all: countProgrammeSupport(items, await declarationsOf(db, programmeId, revision), stands),
    items: new Map(
      items.map((item) => [
        item.amendment,
        countSupport(typed.filter((r) => r.revisionId === revisions.get(item.amendment)?.id)),
      ]),
    ),
  };
}

/**
 * Stand behind every draft of one programme revision in one act, or stop.
 *
 * Supporting writes a support row on each item revision the person does not
 * already support (the amendment engine's rows, under the person's own name
 * on each draft) and one event that names their standing on every item.
 * Withdrawing writes a withdrawal on each item they support. All of it lands
 * in one transaction or none of it does.
 *
 * A key signs the programme message (the programme's id, its revision and its
 * content hash, which covers every item's own hash) and, for each item, the
 * amendment engine's own message, so each row can be recounted exactly as a
 * single support can.
 */
export async function supportProgramme(
  db: Database,
  input: {
    actor: Actor;
    programmeId: string;
    revision: number;
    kind: SupportKind;
    /** For a key: the signature over each item's own message, by amendment id. */
    itemSignatures?: Readonly<Record<string, string>>;
  },
): Promise<ProgrammeSupportCount> {
  const [row] = await db
    .select()
    .from(lawProgrammeRevisions)
    .where(
      and(
        eq(lawProgrammeRevisions.programmeId, input.programmeId),
        eq(lawProgrammeRevisions.revision, input.revision),
      ),
    )
    .limit(1);
  if (!row) throw new AmendmentError(404, "no such programme revision");
  const items = row.items as ProgrammeItem[];
  if (items.length === 0) throw new AmendmentError(409, "the programme holds no draft yet");
  const { actor } = input;
  verifySigned(actor, () =>
    programmeMessage({
      act: input.kind,
      programmeId: input.programmeId,
      revision: input.revision,
      contentHash: row.contentHash,
      address: actor.via === "key" ? actor.address : "",
    }),
  );
  // Each item is checked as a support of its own: the revision exists and, for a key, is signed.
  const checked = await Promise.all(
    items.map(async (item) => {
      let itemActor = actor;
      if (actor.via === "key") {
        const signature = input.itemSignatures?.[item.amendment];
        if (!signature) {
          throw new AmendmentError(400, "a signed act carries a signature for each draft");
        }
        itemActor = { via: "key", address: actor.address, signature };
      }
      const support = {
        actor: itemActor,
        amendmentId: item.amendment,
        revision: item.revision,
        kind: input.kind,
      };
      return { support, revision: await checkSupport(db, support) };
    }),
  );
  const [name] = namesOn(actor, input.programmeId);
  return db.transaction(async (tx) => {
    const written = [];
    for (const { support, revision } of checked) {
      written.push({
        amendment: support.amendmentId,
        revision: support.revision,
        ...(await writeSupport(tx, support, revision, "skip")),
      });
    }
    const declared = (await declarationsOf(tx, input.programmeId, input.revision)).some((d) =>
      namesOn(actor, input.programmeId).includes(d.supporter),
    );
    const changed = written.some((w) => w.written);
    if (input.kind === "support" ? !changed && declared : !changed) {
      throw new AmendmentError(
        409,
        input.kind === "support"
          ? "you already support all of this programme revision"
          : "you support no draft of this programme revision",
      );
    }
    await appendEvent(tx, {
      type: input.kind === "support" ? "programme_supported" : "programme_withdrawn",
      amendmentId: input.programmeId,
      payload: {
        revision: input.revision,
        contentHash: row.contentHash,
        supporter: name,
        proof: proofOf(actor),
        ...(actor.via === "key" ? { signature: actor.signature } : {}),
        // The person's name on each draft: what lets anybody recount who supports all of it.
        items: written.map((w) => ({
          amendment: w.amendment,
          revision: w.revision,
          supporter: w.supporter,
        })),
      },
    });
    return (await supportOf(tx, input.programmeId, input.revision, items)).all;
  });
}

export interface ProgrammeRevisionView {
  id: string;
  revision: number;
  title: string;
  aim: string;
  items: ProgrammeItem[];
  contentHash: string;
  proof: string;
  recordedAt: string;
}

export interface ProgrammeView {
  id: string;
  authority: string;
  author: string;
  /** The programme revision this one started from, when it is a variant. */
  forkedFrom: { programmeId: string; revisionId: string; revision: number; title: string } | null;
  revisions: ProgrammeRevisionView[];
  /** The latest revision. */
  latest: ProgrammeRevisionView;
  /** People who support all of the latest revision, and each item's own count. */
  support: { all: ProgrammeSupportCount; items: Map<string, SupportCount> };
}

const revisionView = (row: LawProgrammeRevision): ProgrammeRevisionView => ({
  id: row.id,
  revision: row.revision,
  title: row.title,
  aim: row.aim,
  items: row.items as ProgrammeItem[],
  contentHash: row.contentHash,
  proof: row.proof,
  recordedAt: row.recordedAt.toISOString(),
});

/** One programme, every revision, and the support behind its latest. */
export async function loadProgramme(db: Reader, id: string): Promise<ProgrammeView | null> {
  const ends = UUID.test(id) ? await endsOf(db, id) : null;
  if (!ends) return null;
  const { first, latest, rows } = ends;
  const [parent] = first.forkedFromRevisionId
    ? await db
        .select()
        .from(lawProgrammeRevisions)
        .where(eq(lawProgrammeRevisions.id, first.forkedFromRevisionId))
        .limit(1)
    : [];
  const view = revisionView(latest);
  return {
    id: first.programmeId,
    authority: first.authority,
    author: first.author,
    forkedFrom: parent
      ? {
          programmeId: parent.programmeId,
          revisionId: parent.id,
          revision: parent.revision,
          title: parent.title,
        }
      : null,
    revisions: rows.map(revisionView),
    latest: view,
    support: await supportOf(db, first.programmeId, latest.revision, view.items),
  };
}

export interface ProgrammeSummary {
  id: string;
  authority: string;
  title: string;
  aim: string;
  revision: number;
  /** How many drafts the latest revision holds. */
  items: number;
  recordedAt: string;
  /** People who support all of the latest revision. */
  support: ProgrammeSupportCount;
}

/** The programmes for an authority (or the ones named), newest first, each at its latest revision. Never ranked. */
export async function listProgrammes(
  db: Reader,
  filter: { authority?: string; ids?: readonly string[]; limit?: number },
): Promise<ProgrammeSummary[]> {
  const conditions = [
    filter.authority ? eq(lawProgrammeRevisions.authority, filter.authority) : undefined,
    filter.ids ? inArray(lawProgrammeRevisions.programmeId, [...filter.ids]) : undefined,
  ].filter(Boolean);
  const rows = await db
    .select()
    .from(lawProgrammeRevisions)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(lawProgrammeRevisions.recordedAt))
    .limit(2000);
  const latest = new Map<string, LawProgrammeRevision>();
  const started = new Map<string, Date>();
  for (const row of rows) {
    const seen = latest.get(row.programmeId);
    if (!seen || row.revision > seen.revision) latest.set(row.programmeId, row);
    if (row.revision === 1) started.set(row.programmeId, row.recordedAt);
  }
  const newest = [...latest.values()]
    .sort(
      (a, b) =>
        (started.get(b.programmeId) ?? b.recordedAt).getTime() -
        (started.get(a.programmeId) ?? a.recordedAt).getTime(),
    )
    .slice(0, Math.min(filter.limit ?? 50, 200));
  return Promise.all(
    newest.map(async (row) => {
      const items = row.items as ProgrammeItem[];
      return {
        id: row.programmeId,
        authority: row.authority,
        title: row.title,
        aim: row.aim,
        revision: row.revision,
        items: items.length,
        recordedAt: (started.get(row.programmeId) ?? row.recordedAt).toISOString(),
        support: (await supportOf(db, row.programmeId, row.revision, items)).all,
      };
    }),
  );
}

/**
 * Where one person stands on a programme revision: which of its drafts they
 * support now, and whether they have said they support all of it.
 */
export async function standingOf(
  db: Reader,
  programmeId: string,
  revision: number,
  items: readonly ProgrammeItem[],
  actor: Actor,
): Promise<{ supported: Set<string>; declared: boolean }> {
  const revisions = await itemRevisions(db, items);
  const supported = new Set<string>();
  for (const item of items) {
    const row = revisions.get(item.amendment);
    if (!row) continue;
    const [latest] = await db
      .select({ kind: lawAmendmentSupports.kind })
      .from(lawAmendmentSupports)
      .where(
        and(
          eq(lawAmendmentSupports.revisionId, row.id),
          inArray(lawAmendmentSupports.supporter, namesOn(actor, item.amendment)),
        ),
      )
      .orderBy(desc(lawAmendmentSupports.recordedAt))
      .limit(1);
    if (latest?.kind === "support") supported.add(item.amendment);
  }
  const names = namesOn(actor, programmeId);
  const declared = (await declarationsOf(db, programmeId, revision)).some((d) =>
    names.includes(d.supporter),
  );
  return { supported, declared };
}

/** The programmes whose latest revision holds this draft: where a draft's page links back to. */
export async function programmesHolding(
  db: Reader,
  amendmentId: string,
): Promise<{ id: string; title: string; author: string }[]> {
  const [draft] = await db
    .select({ authority: lawAmendments.authority, adoptedFor: lawAdoptions.forAuthority })
    .from(lawAmendments)
    .leftJoin(lawAdoptions, eq(lawAdoptions.amendmentId, lawAmendments.id))
    .where(eq(lawAmendments.id, amendmentId))
    .limit(1);
  if (!draft) return [];
  const rows = await db
    .select()
    .from(lawProgrammeRevisions)
    .where(eq(lawProgrammeRevisions.authority, draft.adoptedFor ?? draft.authority))
    .orderBy(asc(lawProgrammeRevisions.revision));
  const latest = new Map(rows.map((r) => [r.programmeId, r]));
  // Ordered by revision, so the first row seen of a programme is its filing: its author's.
  const authors = new Map<string, string>();
  for (const row of rows)
    if (!authors.has(row.programmeId)) authors.set(row.programmeId, row.author);
  return [...latest.values()]
    .filter((r) => (r.items as ProgrammeItem[]).some((i) => i.amendment === amendmentId))
    .map((r) => ({ id: r.programmeId, title: r.title, author: authors.get(r.programmeId)! }));
}
