import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import Careful from "@/components/law/careful";
import CheckList from "@/components/law/check-list";
import OfficialRoutes from "@/components/law/official-routes";
import ProgrammeEdit from "@/components/law/programme-edit";
import ProgrammeSupport from "@/components/law/programme-support";
import ProgrammeVariant from "@/components/law/programme-variant";
import ShareButton from "@/components/places/share-button";
import TechnicalDetails from "@/components/ui/technical-details";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { db } from "@/lib/db/client";
import { careFor } from "@/lib/law/adopt/target";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { tally } from "@/lib/law/checks/checks";
import { loadProgrammePage, type ProgrammeItemView } from "@/lib/law/programme/view";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;

const CHAIN_URL = "/api/v1/law/amendments/log";

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  const t = await getTranslations({ locale, namespace: "Reform" });
  const page = await loadProgrammePage(db, id, locale, null).catch(() => null);
  return { title: page ? page.programme.latest.title : t("metaTitle") };
}

/**
 * One reform programme (design: docs/design/2026-12-reform-programme.md): the
 * aim, one sentence that says where it stands, the drafts as one list, the
 * checks as one list, the official route of the place it is for, support for
 * all of it in one act, and the way to a variant of one's own.
 */
export default async function ProgrammePage({ params }: { params: Params }) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const session = await auth().catch(() => null);
  const me = session ? ({ via: "account", actorId: session.actorId } as const) : null;
  const page = await loadProgrammePage(db, id, locale, me);
  if (!page) notFound();
  const { programme, items, checks, routes, isAuthor, supportsAll } = page;
  const { latest } = programme;
  const t = await getTranslations({ locale, namespace: "Reform" });
  const ta = await getTranslations({ locale, namespace: "Amend.amendment" });
  const format = await getFormatter({ locale });
  const names = await loadAuthorityNames(locale);
  const place = authorityName(names, programme.authority);
  const here = `/law/programmes/${programme.id}`;
  const signInHref = entryHref("sign-in", locale, here);
  const care = await careFor(db, programme.authority);
  const counts = tally(checks.results);
  const day = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });
  const section = "space-y-4 border-t border-default pt-8";
  const h2 = "headline text-2xl sm:text-3xl";
  const empty = items.length === 0;

  /** Where a draft stands, in one line: what it does, what is open in it, whether its act has moved. */
  const standing = (item: ProgrammeItemView) =>
    [
      t("item.changes", { count: item.changes }),
      item.open !== null && item.kind !== "new"
        ? t(item.kind === "template" ? "item.choices" : "item.names", { count: item.open })
        : null,
      item.current ? null : t("item.outdated"),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <main className="section-shell py-section-tight max-md:pt-6">
      <div className="max-w-3xl space-y-10">
        <header className="space-y-5">
          <p className="kicker">{t("kicker", { place })}</p>
          <h1 className="headline text-4xl sm:text-5xl">{latest.aim}</h1>
          <p className="text-xl leading-snug text-fg-secondary" data-standing>
            {t("standing.drafts", { count: items.length })}{" "}
            {!empty && (
              <>
                {t("standing.checks", { open: counts.open, unchecked: counts.not_checked })}{" "}
                {t("standing.support", { total: programme.support.all.total })}
              </>
            )}
          </p>
          <p className="text-sm text-fg-tertiary">
            {t("meta", { revision: latest.revision, date: day(latest.recordedAt) })}
            {programme.forkedFrom && (
              <>
                {" "}
                {t.rich("variantOf", {
                  link: (text) => (
                    <Link
                      href={`/law/programmes/${programme.forkedFrom!.programmeId}`}
                      className="underline"
                    >
                      {text}
                    </Link>
                  ),
                })}
              </>
            )}
          </p>
        </header>

        {empty ? (
          <section className="space-y-4" aria-label={t("add.title")}>
            <p className="text-lg text-fg-secondary">
              {t(isAuthor ? "empty.yours" : "empty.theirs")}
            </p>
            {isAuthor && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={`${here}/add`} className="btn-primary min-h-12 w-full sm:w-auto">
                  {t("add.first")}
                </Link>
                <Link href={`${here}/suggest`} className="btn-secondary min-h-12 w-full sm:w-auto">
                  {t("suggest.button")}
                </Link>
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-4" aria-labelledby="support">
            <h2 id="support" className="sr-only">
              {t("support.title")}
            </h2>
            <ProgrammeSupport
              key={latest.id}
              programmeId={programme.id}
              revision={latest.revision}
              drafts={items.length}
              supports={supportsAll}
              signedIn={Boolean(session)}
              signInHref={signInHref}
            />
            <p className="text-sm text-fg-tertiary">{t("support.what")}</p>
            <p className="text-sm text-fg-tertiary">{t("notLaw", { place })}</p>
          </section>
        )}

        {!empty && (
          <section className={section} aria-labelledby="drafts">
            <h2 id="drafts" className={h2}>
              {t("drafts.title")}
            </h2>
            <ul className="divide-y divide-subtle border-y border-subtle" data-items>
              {items.map((item) => (
                <li key={item.amendment} className="space-y-1 py-4" data-kind={item.kind}>
                  <p className="kicker">
                    {t(`kind.${item.kind}`, {
                      from: authorityName(names, item.act.authority),
                    })}
                  </p>
                  <Link
                    href={`${item.href}?programme=${programme.id}`}
                    className="block text-lg font-medium text-fg-primary hover:underline"
                  >
                    {item.title}
                  </Link>
                  {item.act.title !== item.title &&
                    (item.kind === "change" || item.kind === "adapted") && (
                      <p className="text-sm text-fg-tertiary">{item.act.title}</p>
                    )}
                  <p className="text-sm text-fg-secondary">{standing(item)}</p>
                  <p className="text-sm text-fg-secondary">
                    {t("item.support", { total: item.support.total })}
                    {item.mine && <> · {t("item.mine")}</>}
                  </p>
                  {item.latestRevision > item.revision && !isAuthor && (
                    <p className="text-sm text-fg-tertiary">
                      {t("item.newer", { held: item.revision, latest: item.latestRevision })}
                    </p>
                  )}
                  {isAuthor && (
                    <ProgrammeEdit
                      programmeId={programme.id}
                      amendment={item.amendment}
                      newer={item.latestRevision > item.revision ? item.latestRevision : null}
                      without={latest.items
                        .filter((i) => i.amendment !== item.amendment)
                        .map(({ amendment, revision, note }) => ({
                          amendment,
                          revision,
                          ...(note ? { note } : {}),
                        }))}
                    />
                  )}
                </li>
              ))}
            </ul>
            <p className="text-sm text-fg-tertiary">{t("drafts.counts")}</p>
            {isAuthor && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={`${here}/add`} className="btn-secondary min-h-12 w-full sm:w-auto">
                  {t("add.another")}
                </Link>
                <Link href={`${here}/suggest`} className="btn-secondary min-h-12 w-full sm:w-auto">
                  {t("suggest.button")}
                </Link>
              </div>
            )}
          </section>
        )}

        <section className={section} aria-labelledby="checks">
          <h2 id="checks" className={h2}>
            {t("checks.title")}
          </h2>
          <CheckList
            results={checks.results}
            titles={checks.titles}
            place={place}
            locale={locale}
          />
          <p className="text-sm text-fg-tertiary">{t("checks.note")}</p>
        </section>

        <section className={section} aria-labelledby="route">
          <h2 id="route" className={h2}>
            {t("route.title", { place })}
          </h2>
          {care && <Careful care={care} locale={locale} />}
          {routes.length > 0 ? (
            <OfficialRoutes routes={routes} locale={locale} heading={false} />
          ) : (
            <p className="text-fg-secondary">{t("route.none", { place })}</p>
          )}
          <p className="text-sm text-fg-secondary">{t("route.each")}</p>
        </section>

        <section className={section} aria-label={t("variant.button")}>
          <p className="text-fg-secondary">{t("variant.lead")}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <ProgrammeVariant
              authority={programme.authority}
              title={latest.title}
              aim={latest.aim}
              items={latest.items}
              forkOf={latest.id}
              signedIn={Boolean(session)}
              signInHref={signInHref}
            />
            <ShareButton title={latest.aim} />
          </div>
          <p className="text-sm">
            <Link
              href={`/law/place/${programme.authority}`}
              className="text-fg-secondary underline"
            >
              {t("placeLaw", { place })}
            </Link>
          </p>
          <TechnicalDetails summary={ta("revisions")}>
            <ol className="space-y-3">
              {programme.revisions.map((r) => (
                <li key={r.id} className="space-y-1">
                  <p>
                    {t("revisionRow", {
                      revision: r.revision,
                      date: day(r.recordedAt),
                      drafts: r.items.length,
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
