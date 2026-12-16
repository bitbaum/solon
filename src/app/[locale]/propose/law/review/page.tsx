import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { auth } from "@/lib/auth";
import { isFounder } from "@/lib/domain/founder";
import { lawRefLabel } from "@/lib/domain/law-draft";
import { listAllDraftsForFounder } from "@/lib/domain/law-drafts";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/** The drafts waiting for the founder. To everyone else this page does not exist. */
export default async function ReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const actorId = (await auth())?.actorId;
  if (!actorId || !isFounder(actorId)) notFound();
  const drafts = await listAllDraftsForFounder(actorId);
  const t = await getTranslations({ locale, namespace: "LawDraft" });

  return (
    <PageLayout title={t("review")} kicker={t("metaTitle")}>
      <div className="max-w-3xl">
        {drafts.length === 0 ? (
          <p className="text-fg-secondary">{t("reviewEmpty")}</p>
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
                    {lawRefLabel(d.target)} · {d.ownerName} ·{" "}
                    {d.createdAt.toISOString().slice(0, 10)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageLayout>
  );
}
