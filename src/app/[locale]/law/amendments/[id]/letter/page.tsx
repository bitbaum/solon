import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import LetterWriter, { type LetterRoute } from "@/components/law/letter-writer";
import { localizeRoute } from "@/lib/config/law/routes";
import { db } from "@/lib/db/client";
import { loadAmendment } from "@/lib/law/amend/store";
import type { LetterProposal } from "@/lib/law/amend/letter";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { SITE } from "@/lib/law/site";
import { loadActView } from "@/lib/law/view";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;
type Search = Promise<{ route?: string | string[] }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Amend.letter" });
  // The writer's details never reach a page that a crawler could keep.
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * The letter that carries a proposal to the authority (ROADMAP #law-handoff):
 * the routes this place's law offers a letter for, the proposal's public
 * facts, and a writer that fills in the person's own details in their browser
 * and makes the PDF there. Nothing the person types is sent to Solon.
 */
export default async function LetterPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  if (!UUID.test(id)) notFound();
  const amendment = await loadAmendment(db, id);
  // A letter carries a change to the authority whose act it is; a draft for another place has none yet.
  if (!amendment || amendment.adoptedFor) notFound();
  const t = await getTranslations({ locale, namespace: "Amend.letter" });
  const latest = amendment.revisions.at(-1)!;
  const act = await loadActView(db, { id: amendment.actId, lang: latest.lang, page: 1 });
  const place = authorityName(await loadAuthorityNames(locale), amendment.authority);
  const back = `/law/amendments/${amendment.id}`;

  const routes: LetterRoute[] = amendment.routes.flatMap((r) => {
    if (!r.letter) return [];
    const local = localizeRoute(r, locale);
    return [
      {
        key: r.key,
        name: local.name,
        openTo: r.openTo ?? "everyone",
        whoMaySign: local.whoMaySign,
        template: r.letter,
      },
    ];
  });

  const proposal: LetterProposal = {
    title: latest.title,
    actTitle: act?.title ?? amendment.actId,
    actNumber: act?.systematicNumber ?? null,
    revision: latest.revision,
    contentHash: latest.contentHash,
    // The record in the letter's own language, which is the authority's.
    recordUrl: `${SITE}/${routes[0]?.template.lang ?? locale}${back}`,
    rationale: latest.rationale,
    changes: amendment.amended.flatMap((p) =>
      p.status === "unchanged"
        ? []
        : [
            {
              status: p.status,
              heading: p.heading,
              text: p.text,
            },
          ],
    ),
    support: {
      total: latest.support.total,
      account: latest.support.account,
      signed: latest.support.signed,
    },
  };

  const wanted = (await searchParams).route;
  const initial = routes.find((r) => r.key === (Array.isArray(wanted) ? wanted[0] : wanted));

  return (
    <PageLayout title={t("title")} kicker={latest.title}>
      <div className="max-w-3xl space-y-8">
        <p className="text-fg-secondary">
          <Link href={back} className="text-fg-primary underline">
            {t("back")}
          </Link>{" "}
          · {place}
        </p>
        {routes.length === 0 ? (
          <p className="text-fg-secondary">{t("none")}</p>
        ) : (
          <LetterWriter
            routes={routes}
            initialRoute={initial?.key ?? routes[0]!.key}
            proposal={proposal}
            place={place}
          />
        )}
      </div>
    </PageLayout>
  );
}
