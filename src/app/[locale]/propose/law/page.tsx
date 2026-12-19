import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname, Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import EntryLinks from "@/components/auth/entry-links";
import ArticlePicker from "@/components/law/draft/article-picker";
import DraftForm from "@/components/law/draft/draft-form";
import PageLayout from "@/components/ui/page-layout";
import { auth, authEnabled } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { lawDraftFromQuery, lawRefLabel } from "@/lib/domain/law-draft";
import { rawQueryString, type Query } from "@/lib/domain/proposal-draft";
import { citeLang, loadDraftArticle } from "@/lib/law/draft/article";
import { JURISDICTIONS } from "@/lib/law/cite/aliases";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "LawDraft",
  });
  return { title: t("metaTitle"), robots: { index: false } };
}

/**
 * Suggest a change to one article of the law, with evidence. A link (from a
 * BiasLens article) fills the form in; signed out, the link is kept through
 * creating an account or signing in.
 */
export default async function LawDraftPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Query>;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const q = await searchParams;
  const prefill = lawDraftFromQuery(q);
  const query = rawQueryString(q);
  const here = query ? `/propose/law?${query}` : "/propose/law";
  const t = await getTranslations({ locale, namespace: "LawDraft" });
  const lang = citeLang(locale);
  const [session, article] = await Promise.all([
    auth(),
    prefill.jurisdiction
      ? loadDraftArticle(db, {
          act: prefill.act,
          art: prefill.art,
          jurisdiction: prefill.jurisdiction,
          lang,
        })
      : null,
  ]);
  const ref = article ? lawRefLabel(article.target) : "";
  const host = prefill.sourceUrl ? new URL(prefill.sourceUrl).host : null;

  return (
    <PageLayout
      kicker={
        prefill.source === "biaslens"
          ? host
            ? t("fromBiaslensHost", { host })
            : t("fromBiaslens")
          : t("metaTitle")
      }
      title={article ? t("title", { ref }) : t("heading")}
    >
      <div className="max-w-4xl space-y-8">
        {!prefill.jurisdiction && (
          <p role="status" className="text-sm text-fg-primary">
            {t("jurisdictionUnknown")}
          </p>
        )}
        {!session?.actorId ? (
          <>
            <div className="rounded-surface border border-default bg-surface-base p-4">
              <p className="kicker">{t("yourSuggestion")}</p>
              {prefill.title && (
                <p className="mt-2 text-base font-medium text-fg-primary">{prefill.title}</p>
              )}
              <p className="mt-1 text-sm text-fg-secondary">
                {ref || [prefill.act, prefill.art].filter(Boolean).join(" ")}
              </p>
              <p className="mt-2 text-sm text-fg-secondary">{t("kept")}</p>
            </div>
            {authEnabled ? (
              <EntryLinks
                from={here}
                labels={{ create: t("entryCreate"), signIn: t("entrySignIn") }}
              />
            ) : (
              <p className="text-sm text-fg-secondary">{t("accountsUnavailable")}</p>
            )}
            {article?.actId && (
              <Link
                href={`/law/${article.actId}#${article.path}`}
                className="inline-block text-sm text-fg-secondary underline"
              >
                {t("readArticle")}
              </Link>
            )}
          </>
        ) : article ? (
          <DraftForm
            key={article.target}
            prefill={prefill}
            article={{
              act: `${JURISDICTIONS[article.jurisdiction].system} ${article.number}`,
              path: article.path,
              jurisdiction: article.jurisdiction,
              lang,
              text: article.text,
              held: article.held,
              validFrom: article.validFrom,
              officialUrl: article.officialUrl,
            }}
          />
        ) : (
          <>
            {(prefill.act || prefill.art) && (
              <p role="status" className="text-sm text-fg-primary">
                {t("pickerNotFound")}
              </p>
            )}
            <ArticlePicker
              action={getPathname({ href: "/propose/law", locale })}
              carried={[...new URLSearchParams(query)].filter(
                ([k]) => !["act", "art", "j"].includes(k),
              )}
              act={prefill.act}
              art={prefill.art}
            />
          </>
        )}
        {session?.actorId && (
          <Link href="/propose/law/mine" className="inline-block text-sm text-fg-secondary">
            {t("mine")} →
          </Link>
        )}
      </div>
    </PageLayout>
  );
}
