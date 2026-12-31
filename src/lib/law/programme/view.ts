/**
 * A programme as its page shows it: each draft it holds with what kind of
 * draft it is and where it stands, the checks of all of them, and the support
 * behind it. Everything here is read now; nothing is stored.
 */
import { routesFor, type OfficialRoute } from "@/lib/config/law/routes";
import type { Database } from "@/lib/db/client";
import type { Actor } from "@/lib/domain/proof";
import { findMisfits } from "@/lib/law/adopt/misfits";
import { draftText } from "@/lib/law/adopt/store";
import { loadVocabulary } from "@/lib/law/adopt/vocabulary";
import { namesOn } from "@/lib/law/amend/pseudonym";
import type { AmendmentView } from "@/lib/law/amend/store";
import type { SupportCount } from "@/lib/law/amend/support";
import { runProgrammeChecks, type ChecksReport } from "@/lib/law/checks/run";
import { findChoices } from "@/lib/law/models/choices";
import { modelTextOf, publishesModels } from "@/lib/law/models/sync";
import { loadActView } from "@/lib/law/view";
import { loadProgramme, standingOf, type ProgrammeView } from "./store";

/**
 * What a draft is, by how it was made: a change to an act the place has, a
 * law of another place adapted, a template filled in, or a law written from
 * nothing. Derived from the draft; no draft stores a kind.
 */
export type ItemKind = "change" | "adapted" | "template" | "new";

export interface ProgrammeItemView {
  amendment: string;
  /** The revision the programme holds, and the draft's latest. */
  revision: number;
  latestRevision: number;
  kind: ItemKind;
  title: string;
  note: string | null;
  /** The act it changes or is made from, as its register titles it. */
  act: { id: string; title: string; authority: string };
  href: string;
  /** How many provisions it rewords, removes or adds. */
  changes: number;
  /**
   * What is still open in it: choices of a template not yet made, or names of
   * the place it was taken from. Null where neither applies or could be read.
   */
  open: number | null;
  /** False when the act has changed since the draft was written. */
  current: boolean;
  /** Everybody who supports this draft, whether or not they support the rest. */
  support: SupportCount;
  /** Whether the reader supports it now. */
  mine: boolean;
}

export interface ProgrammePage {
  programme: ProgrammeView;
  items: ProgrammeItemView[];
  checks: ChecksReport;
  /** The official ways the place's law is changed from outside, over every kind of act the drafts are. */
  routes: OfficialRoute[];
  isAuthor: boolean;
  /** Whether the reader has said they support all of the latest revision, and still does. */
  supportsAll: boolean;
}

async function itemOf(
  db: Database,
  view: AmendmentView,
  held: { revision: number; note?: string },
  locale: string,
): Promise<Omit<ProgrammeItemView, "support" | "mine"> & { actKind: string }> {
  const revision =
    view.revisions.find((r) => r.revision === held.revision) ?? view.revisions.at(-1)!;
  const act = await loadActView(db, { id: view.actId, lang: locale, page: 1 });
  const changes = view.amended.filter((p) => p.status !== "unchanged").length;
  const text = draftText(view.amended);
  let kind: ItemKind = "change";
  let open: number | null = null;
  if (view.adoptedFor) {
    if (publishesModels(view.authority)) {
      const model = await modelTextOf(db, view.actId);
      kind = model && model.provisions.length > 0 ? "template" : "new";
      open = findChoices(text).length;
    } else {
      kind = "adapted";
      const report = findMisfits({
        provisions: text,
        lang: revision.lang,
        model: await loadVocabulary(view.authority, revision.lang),
        target: await loadVocabulary(view.adoptedFor.authority, revision.lang),
      });
      open = report.checked ? report.byTerm.length : null;
    }
  }
  return {
    amendment: view.id,
    revision: revision.revision,
    latestRevision: view.revisions.at(-1)!.revision,
    kind,
    title: revision.title,
    note: held.note ?? null,
    act: {
      id: view.actId,
      title: act?.title ?? act?.systematicNumber ?? view.actId,
      authority: view.authority,
    },
    actKind: act?.kind ?? "other",
    href: view.adoptedFor ? `/law/adoptions/${view.id}` : `/law/amendments/${view.id}`,
    changes,
    open,
    current: view.standing.state === "current",
  };
}

/** One programme's page; null when there is no such programme. */
export async function loadProgrammePage(
  db: Database,
  id: string,
  locale: string,
  actor: Actor | null,
): Promise<ProgrammePage | null> {
  const programme = await loadProgramme(db, id);
  if (!programme) return null;
  const { latest } = programme;
  const report = await runProgrammeChecks(db, programme.authority, latest.items, locale);
  const mine = actor
    ? await standingOf(db, programme.id, latest.revision, latest.items, actor)
    : { supported: new Set<string>(), declared: false };
  const items: ProgrammeItemView[] = [];
  const kinds = new Set<string>();
  for (const view of report.views) {
    const held = latest.items.find((i) => i.amendment === view.id)!;
    const { actKind, ...item } = await itemOf(db, view, held, locale);
    // A draft for the place would become an act of the kind its model is.
    kinds.add(actKind);
    items.push({
      ...item,
      support: programme.support.items.get(view.id) ?? { total: 0, signed: 0, account: 0 },
      mine: mine.supported.has(view.id),
    });
  }
  // With no draft yet, the routes for a statute: what most reforms are carried as.
  if (kinds.size === 0) kinds.add("statute");
  const routes = new Map<string, OfficialRoute>();
  for (const kind of kinds) {
    for (const route of routesFor(programme.authority, kind)) routes.set(route.key, route);
  }
  return {
    programme,
    items,
    checks: { results: report.results, titles: report.titles },
    routes: [...routes.values()],
    isAuthor: actor ? namesOn(actor, programme.id).includes(programme.author) : false,
    supportsAll:
      mine.declared &&
      latest.items.length > 0 &&
      latest.items.every((i) => mine.supported.has(i.amendment)),
  };
}
