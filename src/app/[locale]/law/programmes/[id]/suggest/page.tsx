import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import ReformSuggest from "@/components/law/reform-suggest";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { db } from "@/lib/db/client";
import { namesOn } from "@/lib/law/amend/pseudonym";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { loadProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({ locale: toLocale((await params).locale), namespace: "Reform" });
  return { title: t("suggest.title"), robots: { index: false } };
}

/**
 * Suggested drafts for a programme's aim (design:
 * docs/design/2026-12-reform-programme.md, "Suggestions from the aim"). Anybody
 * may look. A suggestion its author takes goes into the programme once they
 * file it; anybody else's becomes a draft of their own.
 */
export default async function SuggestDraftsPage({ params }: { params: Params }) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const programme = await loadProgramme(db, id);
  if (!programme) notFound();
  const { latest } = programme;
  const t = await getTranslations({ locale, namespace: "Reform" });
  const place = authorityName(await loadAuthorityNames(locale), programme.authority);
  const back = `/law/programmes/${programme.id}`;
  const session = await auth().catch(() => null);
  const isAuthor = session
    ? namesOn({ via: "account", actorId: session.actorId }, programme.id).includes(programme.author)
    : false;
  return (
    <main className="section-shell py-section-tight max-md:pt-6">
      <div className="max-w-2xl space-y-8">
        <div className="space-y-4">
          <p className="kicker">{t("kicker", { place })}</p>
          <h1 className="headline text-4xl sm:text-5xl">{t("suggest.title")}</h1>
          <p className="text-lg text-fg-secondary">{latest.aim}</p>
        </div>
        <ReformSuggest
          bare
          authority={programme.authority}
          place={place}
          aim={latest.aim}
          signedIn={Boolean(session)}
          signInHref={entryHref("sign-in", locale, `${back}/suggest`)}
          programme={isAuthor ? programme.id : undefined}
          otherWays={isAuthor ? `${back}/add` : undefined}
        />
        <p className="text-sm text-fg-tertiary">{t("notLaw", { place })}</p>
        <p className="text-sm">
          <Link href={back} className="text-fg-secondary underline">
            {t("add.back")}
          </Link>
        </p>
      </div>
    </main>
  );
}
