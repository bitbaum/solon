import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import PlaceHero from "@/components/places/place-hero";
import ProfileFrame from "@/components/places/profile-frame";
import ShareButton from "@/components/places/share-button";
import ProposalMap from "@/components/places/proposal-map";
import { WORLD_ROUTES } from "@/lib/config/law/routes-world";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { checkIdentifier, findPlaceByIdentifier } from "@/lib/places/by-identifier";
import { placeForGroup } from "@/lib/places/groups";
import { loadProposalGroups } from "@/lib/places/proposal-groups";
import { CLAUSES } from "@/lib/config/world/settlements";
import { byIdentifierHref, placeHref } from "@/lib/places/place-href";
import {
  PROPOSALS,
  alternativesOf,
  partsOf,
  placeRef,
  proposalBySlug,
} from "@/lib/config/world/proposals";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return PROPOSALS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const proposal = proposalBySlug(slug);
  if (!proposal) return {};
  const t = await getTranslations({ locale: toLocale(raw), namespace: "Proposed" });
  return { title: t("page.metaTitle", { name: proposal.name }), description: proposal.summary };
}

/**
 * The places a proposal covers, by name, each linking to its page. A code
 * Solon cannot resolve (or a database that does not answer) keeps its code
 * and the by-identifier route, never a wrong name.
 */
async function placeLinks(refs: readonly string[], locale: string) {
  const today = new Date().toISOString().slice(0, 10);
  return Promise.all(
    refs.map(async (ref) => {
      const { scheme, value } = placeRef(ref);
      const request = checkIdentifier(placesConfig, scheme, value);
      const path = request
        ? await findPlaceByIdentifier(db, request, today).catch(() => null)
        : null;
      const place = path
        ? await placeForGroup(db, placesConfig, path, locale).catch(() => null)
        : null;
      return {
        ref,
        name: place?.name || value,
        href: place ? placeHref(place.path) : byIdentifierHref(scheme, value),
      };
    }),
  );
}

/**
 * One proposed place: what is proposed, where (drawn), what has happened, by
 * which official route a step could be taken, which proposals compete with it
 * or contain it, and the way to start a group for it.
 */
export default async function ProposalPage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const proposal = proposalBySlug(slug);
  if (!proposal) notFound();
  const t = await getTranslations({ locale, namespace: "Proposed" });
  const routes = (proposal.routes ?? [])
    .map((key) => WORLD_ROUTES.find((r) => r.key === key))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const alternatives = alternativesOf(proposal);
  const parts = partsOf(proposal);
  const whole = proposal.partOf ? proposalBySlug(proposal.partOf) : undefined;
  const latest = proposal.record.at(-1);
  const places = await placeLinks(proposal.places, locale);
  // The founding form, pre-filled: a group is never the proposal, so its name is left to the founders.
  const foundHref = `/orgs/new?${new URLSearchParams({
    kind: "association",
    proposal: proposal.slug,
    description: t("page.groupDescription", { name: proposal.name }),
  }).toString()}`;
  // Where proposals compete for one place, a group ranks them (Borda, with the Condorcet
  // winner shown beside it): the options are the competing proposals and no change.
  const rankOptions = [
    proposal.name,
    ...alternativesOf(proposal).map((p) => p.name),
    t("page.rankNoChange"),
  ];
  const rankHref = (org: string) =>
    `/propose?${new URLSearchParams({
      org,
      method: "ranked",
      title: t("page.rankTitle", { name: proposal.name }),
      body: t("page.rankBody", { options: rankOptions.join(", ") }),
      options: rankOptions.join("|"),
    }).toString()}`;
  // The groups working for it: none is the proposal, and a database that does not answer shows none.
  const groups = await loadProposalGroups(db, proposal.slug).catch(() => ({
    groups: [],
    total: 0,
  }));

  return (
    <ProfileFrame
      hero={
        <PlaceHero
          photo={null}
          trail={
            <nav aria-label={t("index.trail")} className="text-sm">
              <Link href="/places/proposed" className="text-fg-secondary hover:underline">
                {t("index.title")}
              </Link>
            </nav>
          }
          share={<ShareButton title={proposal.name} />}
          kicker={t(`aim.${proposal.aim}`)}
          title={proposal.localName ? `${proposal.name} · ${proposal.localName}` : proposal.name}
          line={proposal.summary}
          facts={[
            { label: t("page.status"), value: t(`status.${proposal.status}`) },
            ...(latest ? [{ label: t("page.latest"), value: latest.date.slice(0, 4) }] : []),
            { label: t("page.events"), value: String(proposal.record.length) },
          ]}
          primary={{
            href: foundHref,
            label: t("page.startGroup"),
          }}
        />
      }
    >
      <>
        <section aria-labelledby="where" className="space-y-4">
          <h2 id="where" className="headline text-2xl text-fg-primary">
            {t("page.where")}
          </h2>
          {proposal.outlines.length > 0 && (
            <ProposalMap
              outlines={proposal.outlines}
              label={t("page.mapLabel", { name: proposal.name })}
            />
          )}
          {proposal.unmapped && <p className="text-sm text-fg-secondary">{proposal.unmapped}</p>}
          <p className="text-sm text-fg-secondary">{t("page.places")}</p>
          <ul className="flex flex-wrap gap-2">
            {places.map((place) => (
              <li key={place.ref}>
                <Link
                  href={place.href}
                  className="inline-flex min-h-11 items-center rounded-pill border border-default px-4 text-sm text-fg-primary hover:bg-surface-hover"
                >
                  {place.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {proposal.record.length > 0 && (
          <section aria-labelledby="record" className="space-y-4">
            <h2 id="record" className="headline text-2xl text-fg-primary">
              {t("page.record")}
            </h2>
            <ol className="space-y-4 border-l border-default pl-5">
              {proposal.record.map((e) => (
                <li key={`${e.date}-${e.what.slice(0, 20)}`} className="space-y-1">
                  <p className="text-xs font-semibold tracking-label text-fg-tertiary">{e.date}</p>
                  <p className="text-base text-fg-primary">{e.what}</p>
                  <a
                    href={e.source.url}
                    className="text-sm text-fg-secondary underline underline-offset-4"
                    rel="noreferrer"
                  >
                    {e.source.title}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}

        {routes.length > 0 && (
          <section aria-labelledby="routes" className="space-y-4">
            <h2 id="routes" className="headline text-2xl text-fg-primary">
              {t("page.routes")}
            </h2>
            <ul className="space-y-3">
              {routes.map((r) => (
                <li key={r.key} className="rounded-surface border border-default p-4">
                  <p className="font-semibold text-fg-primary">{r.name}</p>
                  <p className="mt-1 text-sm text-fg-secondary">{r.outcome}</p>
                  <a
                    href={r.source.url}
                    className="mt-2 inline-block text-sm text-fg-secondary underline underline-offset-4"
                    rel="noreferrer"
                  >
                    {r.source.provision}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(whole || parts.length > 0 || alternatives.length > 0) && (
          <section aria-labelledby="related" className="space-y-4">
            <h2 id="related" className="headline text-2xl text-fg-primary">
              {t("page.related")}
            </h2>
            <ul className="space-y-2">
              {whole && (
                <li>
                  {t("page.partOf")}{" "}
                  <Link
                    href={`/places/proposed/${whole.slug}`}
                    className="underline underline-offset-4"
                  >
                    {whole.name}
                  </Link>
                </li>
              )}
              {parts.map((p) => (
                <li key={p.slug}>
                  {t("page.contains")}{" "}
                  <Link
                    href={`/places/proposed/${p.slug}`}
                    className="underline underline-offset-4"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
              {alternatives.map((p) => (
                <li key={p.slug}>
                  {t("page.alternative")}{" "}
                  <Link
                    href={`/places/proposed/${p.slug}`}
                    className="underline underline-offset-4"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
            {alternatives.length > 0 && (
              <p className="text-sm text-fg-secondary">{t("page.ranked")}</p>
            )}
          </section>
        )}

        {proposal.aim !== "autonomy" && proposal.aim !== "cross_border_region" && (
          <section aria-labelledby="papers" className="space-y-3">
            <h2 id="papers" className="headline text-2xl text-fg-primary">
              {t("page.papersTitle")}
            </h2>
            <p className="text-base text-fg-secondary">{t("page.papersBody")}</p>
            <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 whitespace-nowrap">
              {CLAUSES.map((c) => (
                <li key={c.id} className="shrink-0">
                  <Link
                    href={`/places/divorce-papers?proposal=${proposal.slug}#${c.id}`}
                    className="inline-flex rounded-pill border border-default px-3 py-1 text-sm text-fg-secondary hover:bg-surface-hover"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="groups" className="space-y-3">
          <h2 id="groups" className="headline text-2xl text-fg-primary">
            {t("page.groupsTitle")}{" "}
            {groups.total > 0 && <span className="text-fg-tertiary">{groups.total}</span>}
          </h2>
          {groups.groups.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {groups.groups.map((g) => (
                <li key={g.slug} className="min-w-0">
                  <Link
                    href={`/orgs/${g.slug}`}
                    className="flex h-full flex-col gap-1 rounded-surface border border-default p-4 hover:bg-surface-hover"
                  >
                    <span className="font-semibold text-fg-primary">{g.name}</span>
                    {g.description && (
                      <span className="text-sm text-fg-secondary">{g.description}</span>
                    )}
                    <span className="text-xs text-fg-tertiary">
                      {t("page.groupCounts", { members: g.members, open: g.open })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fg-secondary">{t("page.noGroups")}</p>
          )}
          {alternatives.length > 0 && groups.groups.length > 0 && (
            <div className="space-y-2 rounded-surface border border-default p-4">
              <p className="text-sm text-fg-secondary">
                {t("page.rankIntro", { options: rankOptions.join(", ") })}
              </p>
              <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 whitespace-nowrap">
                {groups.groups.map((g) => (
                  <li key={g.slug} className="shrink-0">
                    <Link href={rankHref(g.slug)} className="btn-secondary">
                      {t("page.rankIn", { group: g.name })}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="parallel" className="space-y-3">
          <h2 id="parallel" className="headline text-2xl text-fg-primary">
            {t("page.parallelTitle")}
          </h2>
          <p className="text-base text-fg-secondary">{t("page.parallelBody")}</p>
          <Link href={foundHref} className="btn-primary">
            {t("page.startGroup")}
          </Link>
        </section>
      </>
    </ProfileFrame>
  );
}
