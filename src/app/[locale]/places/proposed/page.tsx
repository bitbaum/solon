import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import PlaceHero from "@/components/places/place-hero";
import ProfileFrame from "@/components/places/profile-frame";
import ShareButton from "@/components/places/share-button";
import ProposalMap from "@/components/places/proposal-map";
import { PROPOSALS, PROPOSAL_OVERVIEW, type Proposal } from "@/lib/config/world/proposals";

type Params = Promise<{ locale: string }>;

/** Countries drawn on the overview: Europe's, where most of the proposals are (config). */
const EUROPE = new Set<string>(PROPOSAL_OVERVIEW.countries);
const LEAVE_OUT = new Set<string>(PROPOSAL_OVERVIEW.leaveOut);

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Proposed" });
  return { title: t("index.title"), description: t("index.intro") };
}

/**
 * Every proposal for a place to govern itself differently that Solon holds:
 * independence, a new state inside a country, a border moved, more powers.
 * Open ones first, then the ones that were achieved, each opening its page.
 */
export default async function ProposalsPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Proposed" });
  const open = PROPOSALS.filter((p) => p.status === "open");
  const achieved = PROPOSALS.filter((p) => p.status === "achieved");
  // One map of every European claim: the divisions of each country, merged per country.
  const europe = new Map<string, Set<string>>();
  const wholeCountries = new Set<string>();
  for (const p of PROPOSALS.filter((x) => x.states.some((s) => EUROPE.has(s)))) {
    for (const o of p.outlines) {
      if (!EUROPE.has(o.country) || LEAVE_OUT.has(o.country)) continue;
      if (o.ids === "all") wholeCountries.add(o.country);
      else {
        const ids = europe.get(o.country) ?? new Set<string>();
        o.ids.forEach((id) => ids.add(id));
        europe.set(o.country, ids);
      }
    }
  }
  const overview = [
    ...[...europe].map(([country, ids]) => ({ country, ids: [...ids] })),
    ...[...wholeCountries].map((country) => ({ country, ids: "all" as const })),
  ];

  const card = (p: Proposal) => (
    <li key={p.slug} className="min-w-0">
      <Link
        href={`/places/proposed/${p.slug}`}
        className="flex h-full flex-col gap-2 rounded-surface border border-default p-4 hover:bg-surface-hover"
      >
        <span className="text-xs font-semibold tracking-label text-fg-tertiary">
          {t(`aim.${p.aim}`)}
        </span>
        <span className="text-lg font-semibold text-fg-primary">{p.name}</span>
        <span className="text-sm text-fg-secondary">{p.summary}</span>
      </Link>
    </li>
  );

  return (
    <ProfileFrame
      wide
      hero={
        <PlaceHero
          photo={null}
          trail={
            <nav aria-label={t("index.trail")} className="text-sm">
              <Link href="/places/world" className="text-fg-secondary hover:underline">
                {t("index.world")}
              </Link>
            </nav>
          }
          share={<ShareButton title={t("index.title")} />}
          kicker={t("index.kicker")}
          title={t("index.title")}
          line={t("index.intro")}
          facts={[
            { label: t("status.open"), value: String(open.length) },
            { label: t("status.achieved"), value: String(achieved.length) },
          ]}
        />
      }
    >
      <>
        <section aria-labelledby="map" className="space-y-3">
          <h2 id="map" className="headline text-2xl text-fg-primary">
            {t("index.mapTitle")}
          </h2>
          <ProposalMap outlines={overview} label={t("index.mapLabel")} divisions={false} />
          <p className="text-sm text-fg-secondary">{t("index.mapNote")}</p>
        </section>
        <section aria-labelledby="open" className="space-y-4">
          <h2 id="open" className="headline text-2xl text-fg-primary">
            {t("status.open")} <span className="text-fg-tertiary">{open.length}</span>
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{open.map(card)}</ul>
        </section>
        <section aria-labelledby="achieved" className="space-y-4">
          <h2 id="achieved" className="headline text-2xl text-fg-primary">
            {t("status.achieved")} <span className="text-fg-tertiary">{achieved.length}</span>
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{achieved.map(card)}</ul>
        </section>
        <Link href="/places/births" className="inline-block text-base text-fg-primary underline">
          {t("index.births")}
        </Link>
      </>
    </ProfileFrame>
  );
}
