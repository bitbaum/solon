import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import CheckList from "@/components/law/check-list";
import OfficialRoutes from "@/components/law/official-routes";
import ProgrammeBack from "@/components/law/programme-back";
import Redline from "@/components/law/redline";
import SupportButton from "@/components/law/support-button";
import PersonLinks, { personHref } from "@/components/people/person-links";
import VoiceForm from "@/components/people/voice-form";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { redline } from "@/lib/law/amend/changes";
import { loadAmendment, supportsNow } from "@/lib/law/amend/store";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { runChecks } from "@/lib/law/checks/run";
import { programmesHolding } from "@/lib/law/programme/store";
import { loadActView } from "@/lib/law/view";
import { namesOnProposal, ownProfiles, voiceOn } from "@/lib/people/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** The chain every proposal and support is recorded in, for anyone to verify. */
const CHAIN_URL = "/api/v1/law/amendments/log";
const card = "rounded-surface border border-default bg-surface-base p-5 sm:p-6";

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Amend.amendment" });
  if (!UUID.test(id)) return { title: t("kicker") };
  const amendment = await loadAmendment(db, id).catch(() => null);
  return { title: amendment?.revisions.at(-1)?.title ?? t("kicker") };
}

/**
 * One proposed change (design: docs/design/2026-11-amending-the-law.md): what
 * it changes as a redline, whether the law has moved under it, who supports
 * it, the official route its law can take, and every revision with its hash.
 */
export default async function AmendmentPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ programme?: string }>;
}) {
  const { locale: raw, id } = await params;
  const wanted = (await searchParams).programme;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  if (!UUID.test(id)) notFound();
  const amendment = await loadAmendment(db, id);
  if (!amendment) notFound();
  // A draft for another place is not a change to this act's own law: it has its own page.
  if (amendment.adoptedFor) redirect({ href: `/law/adoptions/${amendment.id}`, locale });
  const t = await getTranslations({ locale, namespace: "Amend.amendment" });
  const format = await getFormatter({ locale });
  const act = await loadActView(db, { id: amendment.actId, lang: "de", page: 1 });
  const latest = amendment.revisions.at(-1)!;
  const session = await auth().catch(() => null);
  const supports = session
    ? await supportsNow(db, latest.id, amendment.id, { via: "account", actorId: session.actorId })
    : false;
  const tn = await getTranslations({ locale, namespace: "Profiles.voice" });
  const names = await namesOnProposal(
    db,
    { id: amendment.id, author: amendment.author, revisionId: latest.id },
    locale,
  );
  // Their own names are read only where one can be used: on what they filed or support.
  const voice = session ? await voiceOn(db, session.actorId, amendment) : null;
  const own =
    session && voice?.takesPart
      ? await ownProfiles(db, placesConfig, session.accountId, locale)
      : null;
  const usedName = own?.find((p) => p.id === voice?.profileId);
  const changed = amendment.amended.filter((p) => p.status !== "unchanged");
  const day = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });
  const actName = act?.title ?? act?.systematicNumber ?? amendment.actId;
  const place = authorityName(await loadAuthorityNames(locale), amendment.authority);
  const tr = await getTranslations({ locale, namespace: "Reform" });
  const holding = await programmesHolding(db, amendment.id);
  const checks = await runChecks(db, amendment.authority, [{ view: amendment }], locale);

  return (
    <PageLayout title={latest.title} kicker={t("kicker")}>
      <div className="max-w-3xl space-y-8">
        <p className="text-fg-secondary">
          <Link href={`/law/${amendment.actId}`} className="text-fg-primary underline">
            {t("to", { act: actName })}
          </Link>{" "}
          · {place} · {t("filed", { revision: latest.revision, date: day(latest.recordedAt) })}
        </p>
        <ProgrammeBack
          programmes={holding}
          wanted={wanted && UUID.test(wanted) ? wanted : undefined}
          amendment={amendment.id}
          locale={locale}
        />
        {names.author && (
          <p className="text-fg-secondary">
            {tn.rich("by", {
              name: names.author.name,
              person: (text) => (
                <Link
                  href={personHref(names.author!.handle)}
                  className="text-fg-primary underline [overflow-wrap:anywhere]"
                >
                  {text}
                </Link>
              ),
            })}
          </p>
        )}

        <p className={`${card} text-sm text-fg-secondary`}>
          {amendment.standing.state === "current" ? t("current") : t("outdated")}
        </p>

        <section className="space-y-4" aria-labelledby="support">
          <h2 id="support" className="headline text-2xl text-fg-primary">
            {t("support", { total: latest.support.total })}
          </h2>
          {latest.support.total > 0 && (
            <p className="text-sm text-fg-tertiary">
              {t("supportSplit", {
                account: latest.support.account,
                signed: latest.support.signed,
              })}
            </p>
          )}
          <SupportButton
            amendmentId={amendment.id}
            revision={latest.revision}
            supports={supports}
            signedIn={Boolean(session)}
            signInHref={entryHref("sign-in", locale, `/law/amendments/${amendment.id}`)}
          />
          {names.supporters.length > 0 && (
            <div>
              <h3 className="text-sm text-fg-tertiary">{tn("among")}</h3>
              <PersonLinks people={names.supporters} />
            </div>
          )}
          {own && voice && (
            <VoiceForm
              key={`${voice.profileId}-${voice.shown}`}
              proposal={amendment.id}
              names={own.map(({ id, name }) => ({ id, name }))}
              used={
                voice.profileId
                  ? usedName
                    ? { id: usedName.id, name: usedName.name }
                    : "gone"
                  : null
              }
              shown={voice.shown}
            />
          )}
          <p className="text-sm text-fg-tertiary">{t("notLaw")}</p>
        </section>

        <section className="space-y-4" aria-labelledby="changes">
          <h2 id="changes" className="headline text-2xl text-fg-primary">
            {t("changes")}
          </h2>
          {changed.map((p, i) => (
            <article key={`${p.path ?? "new"}-${i}`} className={`${card} space-y-2`}>
              <div className="kicker">{t(p.status as "replaced" | "repealed" | "inserted")}</div>
              <h3 className="font-medium text-fg-primary">{p.heading}</h3>
              <Redline
                parts={
                  p.status === "replaced"
                    ? (p.redline ?? redline(p.before.text, p.text))
                    : p.status === "repealed"
                      ? redline(p.text, "")
                      : redline("", p.text)
                }
              />
            </article>
          ))}
        </section>

        {latest.rationale.trim() && (
          <section className="space-y-3" aria-labelledby="why">
            <h2 id="why" className="headline text-2xl text-fg-primary">
              {t("rationale")}
            </h2>
            <p className="whitespace-pre-line text-fg-secondary">{latest.rationale}</p>
          </section>
        )}

        <OfficialRoutes
          routes={amendment.routes}
          locale={locale}
          title={t("realHere")}
          letterHref={(route) => `/law/amendments/${amendment.id}/letter?route=${route}`}
        />

        <section className="space-y-4" aria-labelledby="checks">
          <h2 id="checks" className="headline text-2xl text-fg-primary">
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

        <section className="space-y-3" aria-labelledby="revisions">
          <h2 id="revisions" className="headline text-2xl text-fg-primary">
            {t("revisions")}
          </h2>
          <ol className="divide-y divide-subtle border-y border-subtle">
            {amendment.revisions.map((r) => (
              <li key={r.id} className="space-y-1 py-4">
                <p className="text-sm text-fg-primary">
                  {t("revisionRow", {
                    revision: r.revision,
                    date: day(r.recordedAt),
                    support: t("support", { total: r.support.total }),
                  })}
                </p>
                <p className="break-all font-mono text-xs text-fg-tertiary">
                  sha256 {r.contentHash}
                </p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-fg-tertiary">
            {t("chain")}{" "}
            <a href={CHAIN_URL} className="underline">
              {t("chainLink")}
            </a>
          </p>
        </section>

        <Link
          href={`/law/${amendment.actId}/amend?fork=${latest.id}`}
          className="btn-frame inline-flex w-full justify-center sm:w-auto"
        >
          {t("fork")}
        </Link>
      </div>
    </PageLayout>
  );
}
