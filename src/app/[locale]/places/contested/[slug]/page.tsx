import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import ContestPage from "@/components/places/contest-page";
import { actKey } from "@/components/law/quoted-words";
import { loadBudgetsOf } from "@/lib/budgets/read";
import { summarize } from "@/lib/budgets/summary";
import { readerMoney } from "@/lib/site/reader-money";
import { db } from "@/lib/db/client";
import { placesConfig } from "@/lib/config/places";
import { GAPS } from "@/lib/config/statistics/gaps";
import { contestView } from "@/lib/places/contest-view";
import { cataloguePathIfAny } from "@/lib/statistics/place-catalogue";
import { findAct } from "@/lib/statistics/read";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;
type SearchParams = Promise<{ in?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const view = contestView(decodeURIComponent(slug), locale);
  if (!view) return {};
  const t = await getTranslations({ locale, namespace: "Places" });
  return {
    title: t("contested.title", { place: view.name }),
    description: view.layered
      ? t("contested.introLayered", { place: view.name })
      : t("contested.intro", { place: view.name, claimant: view.claimant.name }),
  };
}

/** One claimed place, question by question (design `2026-11-contested-law.md` §4.2). */
export default async function ContestedPlacePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const view = contestView(decodeURIComponent(slug), locale);
  if (!view) notFound();
  const acts = [
    ...view.rows.flatMap((r) =>
      r.cells.flatMap((c) => c.provisions.flatMap((p) => (p.act ? [p.act] : []))),
    ),
    ...view.scenarios.flatMap((x) =>
      x.rows.flatMap((r) => r.provisions.flatMap((p) => (p.act ? [p.act] : []))),
    ),
  ];
  const actIds = new Map<string, string>();
  for (const act of acts) {
    const key = actKey(act);
    if (actIds.has(key)) continue;
    const id = await findAct(db, act);
    if (id) actIds.set(key, id);
  }
  const money = await Promise.all(
    view.sides.map(async (side) => ({
      side,
      summary: side.holder ? summarize(await loadBudgetsOf(db, side.holder)) : null,
    })),
  );
  const statistics = await Promise.all(
    view.sides.map(async (side) => ({
      side,
      href: side.holder
        ? await cataloguePathIfAny(db, placesConfig, side.holder, GAPS.coverage)
        : null,
    })),
  );
  const [t, tb] = await Promise.all([
    getTranslations({ locale, namespace: "Places" }),
    getTranslations({ locale, namespace: "Budgets" }),
  ]);
  return (
    <ContestPage
      view={view}
      actIds={actIds}
      money={money}
      statistics={statistics}
      display={await readerMoney(locale, (await searchParams).in)}
      locale={locale}
      t={t}
      tb={tb}
    />
  );
}
