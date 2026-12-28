import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CompanyMaker from "@/components/government/company-maker";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { PAPER_KINDS, type PaperKind } from "@/lib/config/services/life-event";
import { textIn } from "@/lib/config/services/types";
import { eventPath, eventsOf, governmentOf } from "@/lib/government/governments";
import { planKey } from "@/lib/government/plan-view";

type Params = Promise<{ locale: string; place: string; kind: string }>;

/** The plan of this place that needs these papers; null where nobody writes them. */
function planWith(place: string, asked: string) {
  const kind = PAPER_KINDS.find((k) => k === asked);
  const government = governmentOf(place);
  const event =
    government && eventsOf(government).find((e) => e.steps.some((s) => s.papers === kind));
  return kind && government && event ? { kind: kind satisfies PaperKind, government, event } : null;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place, kind } = await params;
  const t = await getTranslations({
    locale: toLocale(locale),
    namespace: "Government.company",
  });
  const found = planWith(place, kind);
  return found ? { title: t(`papersFor.${found.kind}`) } : {};
}

/** The papers of one kind of founding, written on the reader's device, and nothing else on the page. */
export default async function PapersPage({ params }: { params: Params }) {
  const { locale: asked, place, kind } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const found = planWith(place, kind);
  if (!found) notFound();
  const { government, event } = found;
  const t = await getTranslations({ locale, namespace: "Government.company" });
  return (
    <PageLayout kicker={textIn(government.place, locale)} title={t(`papersFor.${found.kind}`)}>
      <div className="max-w-3xl space-y-6">
        <Link
          href={eventPath(government, event.id)}
          className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
        >
          ← {t("toPlan")}
        </Link>
        <CompanyMaker kind={found.kind} plan={planKey(government, event)} />
      </div>
    </PageLayout>
  );
}
