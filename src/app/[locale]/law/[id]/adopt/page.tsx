import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import AdoptPick from "@/components/law/adopt-pick";
import AdoptStart from "@/components/law/adopt-start";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { db } from "@/lib/db/client";
import { actsItCouldReplace, previewAdoption } from "@/lib/law/adopt/store";
import { hasRecordedVocabulary } from "@/lib/law/adopt/vocabulary";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { findChoices } from "@/lib/law/models/choices";
import { modelTextOf } from "@/lib/law/models/sync";
import { authorityOf } from "@/lib/law/places";
import { textIn } from "@/lib/config/services/types";
import { loadActView } from "@/lib/law/view";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;
type SearchParams = Promise<{ for?: string; programme?: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** How many of the names found are said on the first screen. */
const NAMED = 4;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({ locale: toLocale((await params).locale), namespace: "Adopt" });
  return { title: t("metaTitle"), robots: { index: false } };
}

/**
 * Use an act as a model for another place (design: docs/design/2026-12-law-as-model.md).
 * First the place is picked; then, with `?for=<authority>`, one screen says
 * what the draft would start from and starts it. The address carries the
 * choice, so signing in on the way comes back to the same screen.
 */
export default async function AdoptPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  if (!UUID.test(id)) notFound();
  const act = await loadActView(db, { id, lang: locale, page: 1 });
  if (!act?.version) notFound();
  const t = await getTranslations({ locale, namespace: "Adopt" });
  const names = await loadAuthorityNames(locale);
  const title = act.title ?? act.systematicNumber ?? act.id;
  const model = authorityName(names, act.authority);
  const { for: wanted, programme: carried } = await searchParams;
  // A programme the draft is started for: carried in the address, so it survives signing in.
  const programme = carried && UUID.test(carried) ? carried : undefined;
  const found = wanted && wanted !== act.authority ? authorityOf(wanted) : undefined;
  // A collection of model texts is no place a law can be proposed for.
  const target = found?.models ? undefined : found;
  // A model text: written to be adapted, with its author and who paid said on every page of it.
  const modelText = await modelTextOf(db, id);
  const shell = "section-shell py-section-tight max-md:pt-6";

  if (!target) {
    return (
      <main className={shell}>
        <div className="max-w-2xl space-y-8">
          <div className="space-y-4">
            <p className="kicker">{t("kicker")}</p>
            <h1 className="headline text-4xl sm:text-5xl">{t("pick.title")}</h1>
            <p className="text-lg text-fg-secondary">
              {modelText
                ? (await getTranslations({ locale, namespace: "Reform" }))("template.pickLead", {
                    title,
                  })
                : t("pick.lead", { act: title, model })}
            </p>
          </div>
          <AdoptPick actId={id} modelAuthority={act.authority} />
          <p className="text-sm">
            <Link href={`/law/${id}`} className="text-fg-secondary underline">
              {t("pick.back", { act: title })}
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const place = authorityName(names, target.key);
  const preview = await previewAdoption(db, {
    actId: id,
    lang: act.version.lang,
    forAuthority: target.key,
  });
  if (!preview) notFound();
  const replaceable = await actsItCouldReplace(db, target.key, act.kind);
  const session = await auth().catch(() => null);
  const tr = await getTranslations({ locale, namespace: "Reform" });
  const here = `/law/${id}/adopt?for=${target.key}${programme ? `&programme=${programme}` : ""}`;
  const start = (title: string, askTitle = false) => (
    <AdoptStart
      act={{ id, lang: act.version!.lang }}
      forAuthority={target.key}
      title={title.slice(0, 200)}
      replaceable={replaceable}
      signedIn={Boolean(session)}
      signInHref={entryHref("sign-in", locale, here)}
      programme={programme}
      askTitle={askTitle}
    />
  );
  const foot = (
    <>
      <p className="text-sm text-fg-tertiary">{t("draft.notLaw", { place })}</p>
      <p className="text-sm">
        <Link
          href={programme ? `/law/programmes/${programme}/add` : `/law/${id}/adopt`}
          className="text-fg-secondary underline"
        >
          {programme ? tr("add.otherWay") : t("start.otherPlace")}
        </Link>
      </p>
    </>
  );
  if (modelText) {
    const blank = modelText.provisions.length === 0;
    const choices = findChoices(
      modelText.provisions.map((p) => ({ id: p.path, heading: p.heading, text: p.text })),
    ).length;
    return (
      <main className={shell}>
        <div className="max-w-2xl space-y-10">
          <div className="space-y-4">
            <p className="kicker">{tr(blank ? "newLaw.kicker" : "template.kicker")}</p>
            <h1 className="headline text-4xl sm:text-5xl">
              {blank ? tr("newLaw.title", { place }) : t("start.title", { act: title, place })}
            </h1>
          </div>
          <div className="space-y-5">
            {blank ? (
              <p className="text-xl leading-snug text-fg-secondary">{tr("newLaw.lead")}</p>
            ) : (
              <>
                <p className="text-xl leading-snug text-fg-secondary">
                  {textIn(modelText.summary, locale)}
                </p>
                <p className="text-fg-secondary">
                  {tr("template.counts", { provisions: preview.provisions, choices })}
                </p>
                <dl className="space-y-3 border-y border-subtle py-4 text-sm" data-template-origin>
                  {(["author", "funding", "review"] as const).map((key) => (
                    <div key={key}>
                      <dt className="text-fg-tertiary">{tr(`template.${key}`)}</dt>
                      <dd className="text-fg-primary">{textIn(modelText[key], locale)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-sm">
                  <Link href={`/law/${id}`} className="text-fg-primary underline">
                    {tr("template.read")}
                  </Link>
                </p>
              </>
            )}
          </div>
          {start(blank ? "" : title, blank)}
          {foot}
        </div>
      </main>
    );
  }
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const report = preview.misfits;
  const line = "text-xl leading-snug text-fg-secondary sm:text-2xl";
  return (
    <main className={shell}>
      <div className="max-w-2xl space-y-10">
        <div className="space-y-4">
          <p className="kicker">{t("kicker")}</p>
          <h1 className="headline text-4xl sm:text-5xl">
            {t("start.title", { act: title, place })}
          </h1>
        </div>
        <div className="space-y-5">
          <p className={line}>{t("start.provisions", { count: preview.provisions, model })}</p>
          {report.checked ? (
            <>
              <p className={line}>
                {t("start.misfits", { count: report.misfits.length, model, place })}
              </p>
              {report.byTerm.length > 0 && (
                <p className="text-fg-secondary">
                  {t("start.namesList", {
                    names: list.format(report.byTerm.slice(0, NAMED).map((n) => `«${n.name}»`)),
                  })}
                </p>
              )}
              {!hasRecordedVocabulary(act.authority) && (
                <p className="text-fg-secondary">{t("start.placesOnly", { model })}</p>
              )}
              {!hasRecordedVocabulary(target.key) && report.misfits.length > 0 && (
                <p className="text-fg-secondary">{t("start.targetUnknown", { place })}</p>
              )}
            </>
          ) : (
            <p className={line}>{t("start.notChecked", { model })}</p>
          )}
          <p className="text-fg-secondary">{t("start.yours")}</p>
        </div>
        {start(t("start.defaultTitle", { act: title, place }))}
        {foot}
      </div>
    </main>
  );
}
