import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import AdoptionVariant from "@/components/law/adoption-variant";
import AdoptionWorkbench, { type OpenQuestion } from "@/components/law/adoption-workbench";
import Careful from "@/components/law/careful";
import CheckList from "@/components/law/check-list";
import ChoiceText from "@/components/law/choice-text";
import DraftComposer from "@/components/law/draft-composer";
import ProgrammeBack from "@/components/law/programme-back";
import TranslationLoader from "@/components/law/translation-loader";
import OfficialRoutes from "@/components/law/official-routes";
import Redline from "@/components/law/redline";
import SupportButton from "@/components/law/support-button";
import ShareButton from "@/components/places/share-button";
import TechnicalDetails from "@/components/ui/technical-details";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import type { ModelCommentary } from "@/lib/config/law/models";
import { textIn } from "@/lib/config/services/types";
import { db } from "@/lib/db/client";
import { holdsLawOf, loadAdoption } from "@/lib/law/adopt/store";
import { careFor } from "@/lib/law/adopt/target";
import { draftTranslation } from "@/lib/law/adopt/translation";
import { redline, type AmendedProvision } from "@/lib/law/amend/changes";
import { namesOn } from "@/lib/law/amend/pseudonym";
import { loadRevision, supportsNow } from "@/lib/law/amend/store";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { runChecks } from "@/lib/law/checks/run";
import { findChoices } from "@/lib/law/models/choices";
import { composedFrom, readingOf } from "@/lib/law/models/compose";
import { modelTextOf } from "@/lib/law/models/sync";
import { programmesHolding } from "@/lib/law/programme/store";
import { loadActView } from "@/lib/law/view";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CHAIN_URL = "/api/v1/law/amendments/log";
/** How many changes are shown before the rest fold away. */
const SHOWN = 4;
/** Names listed before the rest fold away: a phone screen and a half. */
const NAMES_SHOWN = 8;

async function titles(id: string, locale: string) {
  const adoption = UUID.test(id) ? await loadAdoption(db, id).catch(() => null) : null;
  if (!adoption) return null;
  const act = await loadActView(db, { id: adoption.actId, lang: locale, page: 1 });
  const names = await loadAuthorityNames(locale);
  return {
    adoption,
    // A model text: a template, or the empty act a law written from nothing starts from.
    modelText: await modelTextOf(db, adoption.actId),
    act: act?.title ?? act?.systematicNumber ?? adoption.actId,
    kind: act?.kind ?? "other",
    model: authorityName(names, adoption.authority),
    place: authorityName(names, adoption.adoptedFor.authority),
  };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  const t = await getTranslations({ locale, namespace: "Adopt" });
  const found = await titles(id, locale);
  return {
    title: !found
      ? t("metaTitle")
      : found.modelText
        ? found.adoption.revisions.at(-1)!.title
        : t("draft.title", { act: found.act, place: found.place }),
  };
}

function ChangeCard({
  p,
  label,
  translated,
}: {
  p: AmendedProvision;
  label: string;
  /** The proposed words in the reader's language, with the line that says a machine made them. */
  translated?: { text: string; note: string; lang: string };
}) {
  return (
    <article className="space-y-2 border-t border-subtle pt-5">
      <div className="kicker">{label}</div>
      <h3 className="font-medium text-fg-primary">{p.heading}</h3>
      <Redline
        parts={
          p.status === "replaced"
            ? redline(p.before.text, p.text)
            : p.status === "repealed"
              ? redline(p.text, "")
              : redline("", p.text)
        }
      />
      {translated && (
        <div className="space-y-1 border-l-2 border-subtle pl-3" lang={translated.lang}>
          <p className="text-xs text-fg-tertiary">{translated.note}</p>
          <p className="whitespace-pre-line text-fg-secondary">{translated.text}</p>
        </div>
      )}
    </article>
  );
}

/**
 * One draft made from a model (design: docs/design/2026-12-law-as-model.md):
 * a sentence that says what it is and where it stands, its open questions one
 * at a time for its author, what it still names, what it changes from the
 * model as a redline, the official route of the place it is for, support, and
 * the way to a variant of one's own.
 */
export default async function AdoptionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ translated?: string; programme?: string }>;
}) {
  const { locale: raw, id } = await params;
  const query = await searchParams;
  const wantsTranslation = query.translated === "1";
  const fromProgramme = query.programme && UUID.test(query.programme) ? query.programme : undefined;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const found = await titles(id, locale);
  if (!found) notFound();
  const { adoption, act, model, place, modelText } = found;
  const tr = await getTranslations({ locale, namespace: "Reform" });
  const target = adoption.adoptedFor.authority;
  const t = await getTranslations({ locale, namespace: "Adopt" });
  const ta = await getTranslations({ locale, namespace: "Amend.amendment" });
  const format = await getFormatter({ locale });
  const latest = adoption.revisions.at(-1)!;
  const here = `/law/adoptions/${adoption.id}`;
  const signInHref = entryHref(
    "sign-in",
    locale,
    fromProgramme ? `${here}?programme=${fromProgramme}` : here,
  );

  const session = await auth().catch(() => null);
  const me = session ? ({ via: "account", actorId: session.actorId } as const) : null;
  const isAuthor = me ? namesOn(me, adoption.id).includes(adoption.author) : false;
  const supports = me ? await supportsNow(db, latest.id, adoption.id, me) : false;

  const changed = adoption.amended.filter((p) => p.status !== "unchanged");
  // The reform programmes that hold this draft; the author's own take each revision saved here.
  const holding = await programmesHolding(db, adoption.id);
  const mine = me
    ? holding.filter((p) => namesOn(me, p.id).includes(p.author)).map((p) => p.id)
    : [];
  // A draft made from a model text is written, not adapted: its choices, then its words.
  const composed = modelText ? composedFrom(adoption.amended) : [];
  const reading = readingOf(composed);
  const openChoices = findChoices(reading).length;
  const blank = modelText ? modelText.provisions.length === 0 : false;
  const commentary: Record<string, ModelCommentary> = Object.fromEntries(
    (modelText?.provisions ?? []).flatMap((p) => (p.commentary ? [[p.path, p.commentary]] : [])),
  );
  const composing = Boolean(modelText) && isAuthor && adoption.standing.state === "current";
  const checks = await runChecks(db, target, [{ view: adoption }], locale);
  const report = adoption.misfits;
  const byPath = new Map(adoption.amended.flatMap((p) => (p.path ? [[p.path, p] as const] : [])));
  // The author's questions: every provision of the model that still carries one of its names.
  const questions: OpenQuestion[] =
    isAuthor && !modelText && report.checked && adoption.standing.state === "current"
      ? report.misfits.flatMap((m) => {
          const p = byPath.get(m.provision);
          if (!p || p.status === "repealed") return [];
          return [
            {
              path: m.provision,
              heading: p.heading,
              base: p.status === "replaced" ? p.before.text : p.text,
              text: p.text,
              marks: m.marks.map(({ start, end }) => ({ start, end })),
              names: m.names.map(({ term, name, targetCalls }) => ({ term, name, targetCalls })),
            },
          ];
        })
      : [];

  const [parent, replaced, care, held] = await Promise.all([
    adoption.forkedFromRevisionId ? loadRevision(db, adoption.forkedFromRevisionId) : null,
    adoption.adoptedFor.replaces
      ? loadActView(db, { id: adoption.adoptedFor.replaces, lang: locale, page: 1 })
      : null,
    careFor(db, target),
    holdsLawOf(db, target),
  ]);
  // The reader's language, when it is not the draft's: the proposed words from the translation cache.
  const foreign = latest.lang !== locale;
  const language = (code: string) =>
    new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
  const translation =
    foreign && wantsTranslation ? await draftTranslation(db, adoption.amended, locale) : null;
  const inReaderLanguage = (p: AmendedProvision) => {
    const text = p.status === "repealed" ? undefined : translation?.of.get(p.text);
    return text
      ? { text, lang: locale, note: t("read.machine", { to: language(locale) }) }
      : undefined;
  };
  const day = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });
  const section = "space-y-4 border-t border-default pt-8";
  const h2 = "headline text-2xl sm:text-3xl";
  type Named = Extract<typeof report, { checked: true }>["byTerm"][number];
  const nameRow = (term: Named) => (
    <li key={term.term} className="flex items-baseline justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block font-medium text-fg-primary">{term.name}</span>
        <span className="block text-sm text-fg-tertiary">{t(`still.kinds.${term.kind}`)}</span>
      </span>
      <span className="shrink-0 text-sm tabular-nums text-fg-secondary">
        {t("still.row", { count: term.provisions })}
      </span>
    </li>
  );

  return (
    <main className="section-shell py-section-tight max-md:pt-6">
      <div className="max-w-3xl space-y-10">
        <header className="space-y-5">
          <p className="kicker">{t("draft.kicker", { place })}</p>
          <h1 className="headline text-4xl sm:text-5xl">
            {modelText ? latest.title : t("draft.title", { act, place })}
          </h1>
          <p className="text-xl leading-snug text-fg-secondary">
            {modelText ? (
              <>
                {tr("draft.articles", { count: reading.length })}{" "}
                {!blank && tr("draft.choices", { open: openChoices })}
              </>
            ) : (
              <>
                {t("draft.standing", { changes: changed.length })}{" "}
                {report.checked
                  ? t("draft.open", { open: report.byTerm.length, model })
                  : t("start.notChecked", { model })}
              </>
            )}
          </p>
          <ProgrammeBack
            programmes={holding}
            wanted={fromProgramme}
            amendment={adoption.id}
            locale={locale}
          />
          <p className="text-sm text-fg-tertiary">
            {modelText
              ? blank
                ? tr("draft.metaNew", { revision: latest.revision, date: day(latest.recordedAt) })
                : tr.rich("draft.metaTemplate", {
                    name: act,
                    revision: latest.revision,
                    date: day(latest.recordedAt),
                    act: (text) => (
                      <Link href={`/law/${adoption.actId}`} className="underline">
                        {text}
                      </Link>
                    ),
                  })
              : t.rich("draft.meta", {
                  model,
                  revision: latest.revision,
                  date: day(latest.recordedAt),
                  act: (text) => (
                    <Link href={`/law/${adoption.actId}`} className="underline">
                      {text}
                    </Link>
                  ),
                })}
            {parent && (
              <>
                {" "}
                {t.rich("draft.variantOf", {
                  link: (text) => (
                    <Link href={`/law/adoptions/${parent.amendmentId}`} className="underline">
                      {text}
                    </Link>
                  ),
                })}
              </>
            )}
          </p>
          {modelText && !blank && (
            <p className="text-sm text-fg-tertiary" data-template-origin>
              {textIn(modelText.author, locale)} {textIn(modelText.funding, locale)}{" "}
              {textIn(modelText.review, locale)}
            </p>
          )}
          {foreign && !modelText && (
            <p className="text-sm text-fg-secondary">
              {t("read.inLanguage", { language: language(latest.lang) })}{" "}
              <Link href={`/law/${adoption.actId}`} className="underline">
                {t("read.model", { to: language(locale) })}
              </Link>
            </p>
          )}
          {foreign && modelText && (
            <p className="text-sm text-fg-secondary">
              {t("read.inLanguage", { language: language(latest.lang) })}
            </p>
          )}
          {adoption.standing.state !== "current" && (
            <p className="border-l-2 border-strong pl-3 text-fg-primary">
              {t("draft.outdated", { model })}
            </p>
          )}
        </header>

        {questions.length > 0 && (
          <div className="rounded-surface border border-default bg-surface-base p-5 sm:p-8">
            <AdoptionWorkbench
              key={latest.id}
              adoptionId={adoption.id}
              revision={latest.revision}
              lang={latest.lang}
              title={latest.title}
              rationale={latest.rationale}
              saved={latest.changes}
              questions={questions}
              terms={report.checked ? report.byTerm : []}
              model={adoption.vocabulary.model}
              target={adoption.vocabulary.target}
              place={place}
              programmes={mine}
            />
          </div>
        )}

        {composing && (
          <div className="rounded-surface border border-default bg-surface-base p-5 sm:p-8">
            <DraftComposer
              key={latest.id}
              adoptionId={adoption.id}
              revision={latest.revision}
              lang={latest.lang}
              title={latest.title}
              rationale={latest.rationale}
              provisions={composed}
              saved={latest.changes}
              commentary={commentary}
              programmes={mine}
            />
          </div>
        )}

        <section className={section} aria-labelledby="support">
          <h2 id="support" className={h2}>
            {ta("support", { total: latest.support.total })}
          </h2>
          {latest.support.total > 0 && (
            <p className="text-sm text-fg-tertiary">
              {ta("supportSplit", {
                account: latest.support.account,
                signed: latest.support.signed,
              })}
            </p>
          )}
          <SupportButton
            amendmentId={adoption.id}
            revision={latest.revision}
            supports={supports}
            signedIn={Boolean(session)}
            signInHref={signInHref}
            api="/api/v1/law/adoptions"
            quiet={questions.length > 0 || composing}
          />
          <p className="text-sm text-fg-tertiary">{t("draft.notLaw", { place })}</p>
        </section>

        {report.checked && !modelText && questions.length === 0 && (
          <section className={section} aria-labelledby="still">
            <h2 id="still" className={h2}>
              {t("still.title")}
            </h2>
            {report.byTerm.length === 0 ? (
              <p className="text-fg-secondary">{t("still.none", { model })}</p>
            ) : (
              <>
                <ul className="divide-y divide-subtle border-y border-subtle">
                  {report.byTerm.slice(0, NAMES_SHOWN).map(nameRow)}
                </ul>
                {report.byTerm.length > NAMES_SHOWN && (
                  <details>
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-fg-primary underline">
                      {t("still.more", { count: report.byTerm.length })}
                    </summary>
                    <ul className="divide-y divide-subtle border-b border-subtle">
                      {report.byTerm.slice(NAMES_SHOWN).map(nameRow)}
                    </ul>
                  </details>
                )}
              </>
            )}
            {!report.targetKnown && report.byTerm.length > 0 && (
              <p className="text-sm text-fg-tertiary">{t("start.targetUnknown", { place })}</p>
            )}
          </section>
        )}

        {modelText && !composing && (
          <section className={section} aria-labelledby="text">
            <h2 id="text" className={h2}>
              {tr("draft.textTitle")}
            </h2>
            {reading.length === 0 ? (
              <p className="text-fg-secondary">{tr("draft.noText")}</p>
            ) : (
              <ol className="divide-y divide-subtle border-y border-subtle">
                {reading.map((p) => (
                  <li key={p.id} className="space-y-2 py-4">
                    <h3 className="font-medium text-fg-primary">{p.heading}</h3>
                    <ChoiceText text={p.text} className="leading-relaxed text-fg-secondary" />
                  </li>
                ))}
              </ol>
            )}
            {openChoices > 0 && <p className="text-sm text-fg-tertiary">{tr("draft.openNote")}</p>}
          </section>
        )}

        <section className={section} aria-labelledby="checks">
          <h2 id="checks" className={h2}>
            {tr("checks.title")}
          </h2>
          <CheckList
            results={checks.results}
            titles={checks.titles}
            place={place}
            locale={locale}
          />
          <p className="text-sm text-fg-tertiary">{tr("checks.note")}</p>
        </section>

        {!modelText && (
          <section className={section} aria-labelledby="changes">
            <h2 id="changes" className={h2}>
              {t("changes.title")}
            </h2>
            {changed.length === 0 ? (
              <p className="text-fg-secondary">{t("changes.none")}</p>
            ) : (
              <>
                {foreign && (
                  <div className="space-y-3">
                    {translation && (
                      <p className="text-sm text-fg-secondary">
                        {t("read.note", { to: language(locale), from: language(latest.lang) })}
                      </p>
                    )}
                    <Link
                      href={translation ? here : `${here}?translated=1#changes`}
                      className="inline-flex min-h-11 items-center text-fg-primary underline"
                    >
                      {translation
                        ? t("read.hide", { from: language(latest.lang) })
                        : t("read.show", { to: language(locale) })}
                    </Link>
                    {translation && !translation.complete && (
                      <div>
                        <TranslationLoader
                          act={adoption.actId}
                          page={1}
                          to={locale}
                          draft={adoption.id}
                          labels={{
                            translate: t("read.translate", { to: language(locale) }),
                            translating: t("read.translating"),
                            failed: t("read.failed", { from: language(latest.lang) }),
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {changed.slice(0, SHOWN).map((p, i) => (
                  <ChangeCard
                    key={`${p.path ?? "new"}-${i}`}
                    p={p}
                    label={ta(p.status as "replaced" | "repealed" | "inserted")}
                    translated={inReaderLanguage(p)}
                  />
                ))}
                {changed.length > SHOWN && (
                  <details className="space-y-5">
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-fg-primary underline">
                      {t("changes.more", { count: changed.length })}
                    </summary>
                    {changed.slice(SHOWN).map((p, i) => (
                      <ChangeCard
                        key={`${p.path ?? "new"}-more-${i}`}
                        p={p}
                        label={ta(p.status as "replaced" | "repealed" | "inserted")}
                      />
                    ))}
                  </details>
                )}
              </>
            )}
          </section>
        )}

        <section className={section} aria-labelledby="beside">
          <h2 id="beside" className={h2}>
            {t("beside.title", { place })}
          </h2>
          {replaced && (
            <p className="text-fg-secondary">
              {t.rich("beside.replaces", {
                name: replaced.title ?? replaced.systematicNumber ?? replaced.id,
                act: (text) => (
                  <Link href={`/law/${replaced.id}`} className="text-fg-primary underline">
                    {text}
                  </Link>
                ),
              })}
            </p>
          )}
          {held ? (
            <p>
              <Link href={`/law/place/${target}`} className="text-fg-primary underline">
                {t("beside.law", { place })}
              </Link>
            </p>
          ) : (
            <p className="text-fg-secondary">{t("beside.notHeld", { place })}</p>
          )}
        </section>

        <section className={section} aria-labelledby="route">
          <h2 id="route" className={h2}>
            {t("route.title", { place })}
          </h2>
          {care && <Careful care={care} locale={locale} />}
          {adoption.routes.length > 0 ? (
            <OfficialRoutes routes={adoption.routes} locale={locale} heading={false} />
          ) : (
            <p className="text-fg-secondary">{t("route.none", { place })}</p>
          )}
        </section>

        <section className={section} aria-label={t("variant.button")}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <AdoptionVariant
              act={adoption.actId}
              lang={latest.lang}
              forAuthority={target}
              replaces={adoption.adoptedFor.replaces}
              title={latest.title}
              rationale={latest.rationale}
              changes={latest.changes}
              forkOf={latest.id}
              signedIn={Boolean(session)}
              signInHref={signInHref}
            />
            <ShareButton title={modelText ? latest.title : t("draft.title", { act, place })} />
          </div>
          <TechnicalDetails summary={ta("revisions")}>
            <ol className="space-y-3">
              {adoption.revisions.map((r) => (
                <li key={r.id} className="space-y-1">
                  <p>
                    {ta("revisionRow", {
                      revision: r.revision,
                      date: day(r.recordedAt),
                      support: ta("support", { total: r.support.total }),
                    })}
                  </p>
                  <p className="break-all font-mono text-fg-tertiary">sha256 {r.contentHash}</p>
                </li>
              ))}
            </ol>
            <p>
              {ta("chain")}{" "}
              <a href={CHAIN_URL} className="underline">
                {ta("chainLink")}
              </a>
            </p>
          </TechnicalDetails>
        </section>
      </div>
    </main>
  );
}
