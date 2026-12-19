import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import FounderActions from "@/components/law/draft/founder-actions";
import LawChange from "@/components/law/draft/law-change";
import PageLayout from "@/components/ui/page-layout";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { isFounder } from "@/lib/domain/founder";
import { LINK_TEXT_MAX, lawRefLabel, parseLawTarget, readLawContent } from "@/lib/domain/law-draft";
import { getDraftForViewer } from "@/lib/domain/law-drafts";
import { articleOfTarget, citeLang } from "@/lib/law/draft/article";
import { JURISDICTIONS } from "@/lib/law/cite/aliases";
import type { LawDraftRow } from "@/lib/db/law-drafts-schema";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; draftId: string }>;

/** The title is the draft's own only for someone who may read it. */
export async function generateMetadata({ params }: { params: Params }) {
  const { draftId } = await params;
  const draft = await getDraftForViewer(draftId, (await auth())?.actorId);
  return { ...(draft ? { title: `${draft.title} — Solon` } : {}), robots: { index: false } };
}

/** The same suggestion in the form again, carrying what fits in a link. */
function againHref(draft: LawDraftRow) {
  const target = parseLawTarget(draft.target)!;
  const content = readLawContent(draft.proposedContent);
  const q = new URLSearchParams({
    act: `${JURISDICTIONS[target.jurisdiction].system} ${target.number}`,
    art: target.path,
    j: target.jurisdiction,
    title: draft.title,
  });
  if (draft.body.length <= LINK_TEXT_MAX) q.set("why", draft.body);
  if (content.after.length <= LINK_TEXT_MAX) q.set("after", content.after);
  for (const url of content.evidence) q.append("ev", url);
  return `/propose/law?${q}`;
}

/** One private draft, for its owner or the founder. Anyone else gets the 404 of a missing id. */
export default async function DraftPage({ params }: { params: Params }) {
  const { locale: raw, draftId } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const actorId = (await auth())?.actorId;
  const draft = await getDraftForViewer(draftId, actorId);
  if (!draft) notFound();
  const founder = isFounder(actorId);
  const content = readLawContent(draft.proposedContent);
  const article = await articleOfTarget(db, draft.target, citeLang(locale));
  const t = await getTranslations({ locale, namespace: "LawDraft" });

  return (
    <PageLayout
      kicker={t("title", { ref: lawRefLabel(draft.target) })}
      title={draft.title}
      description={t(`status.${draft.status as "submitted"}`)}
    >
      <div className="max-w-4xl space-y-8">
        {draft.status === "rejected" && (
          <section className="rounded-surface border border-default bg-surface-base p-5">
            <h2 className="kicker">{t("reasonLabel")}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-fg-primary">
              {draft.decisionReason}
            </p>
          </section>
        )}
        {draft.proposalId && (
          <Link href={`/proposals/${draft.proposalId}`} className="btn-primary inline-flex">
            {t("openPublic")}
          </Link>
        )}
        {founder && (
          <p className="text-sm text-fg-secondary">
            {t(content.author.showName ? "authorNamed" : "authorHidden", {
              name: draft.ownerName,
            })}
          </p>
        )}
        <LawChange content={content} why={draft.body} officialUrl={article?.officialUrl ?? null} />
        {founder && draft.status === "submitted" && <FounderActions draftId={draft.id} />}
        <p className="text-sm text-fg-tertiary">
          {t("transparency")} {t("noEdit")}
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-fg-secondary">
          {draft.ownerActorId === actorId && draft.status === "rejected" && (
            <Link href={againHref(draft)} className="underline">
              {t("again")}
            </Link>
          )}
          <Link href="/propose/law/mine">{t("mine")} →</Link>
          {founder && <Link href="/propose/law/review">{t("review")} →</Link>}
        </div>
      </div>
    </PageLayout>
  );
}
