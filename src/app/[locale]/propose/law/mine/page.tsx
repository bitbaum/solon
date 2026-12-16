import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import EntryLinks from "@/components/auth/entry-links";
import PageLayout from "@/components/ui/page-layout";
import { auth } from "@/lib/auth";
import { isFounder } from "@/lib/domain/founder";
import { lawRefLabel } from "@/lib/domain/law-draft";
import { listOwnDrafts } from "@/lib/domain/law-drafts";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "LawDraft",
  });
  return { title: t("mine"), robots: { index: false } };
}

/** The signed-in account's own drafts, each with where it stands in words. */
export default async function MyDraftsPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "LawDraft" });
  const actorId = (await auth())?.actorId;
  const drafts = actorId ? await listOwnDrafts(actorId) : [];

  return (
    <PageLayout title={t("mine")} kicker={t("metaTitle")}>
      <div className="max-w-3xl space-y-6">
        {!actorId ? (
          <EntryLinks
            from="/propose/law/mine"
            labels={{ create: t("entryCreate"), signIn: t("entrySignIn") }}
          />
        ) : drafts.length === 0 ? (
          <>
            <p className="text-fg-secondary">{t("mineEmpty")}</p>
            <Link href="/law" className="btn-primary inline-flex">
              {t("browseLaw")}
            </Link>
          </>
        ) : (
          <ul className="space-y-3">
            {drafts.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/propose/law/${d.id}`}
                  className="block rounded-surface border border-default bg-surface-base p-5 hover:bg-surface-raised"
                >
                  <p className="font-semibold text-fg-primary">{d.title}</p>
                  <p className="mt-1 text-sm text-fg-secondary">
                    {lawRefLabel(d.target)} · {t(`status.${d.status as "submitted"}`)}
                  </p>
                  {d.status === "rejected" && (
                    <p className="mt-1 text-sm text-fg-primary">{d.decisionReason}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {isFounder(actorId) && (
          <Link href="/propose/law/review" className="inline-block text-sm text-fg-secondary">
            {t("review")} →
          </Link>
        )}
      </div>
    </PageLayout>
  );
}
