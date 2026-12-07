import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { PROPOSALS, placeRef, type Proposal } from "@/lib/config/world/proposals";

/** The proposals that cover a place, by the identifiers it carries (`scheme:value`). */
export function proposalsCovering(refs: readonly string[]): Proposal[] {
  const held = new Set(refs);
  return PROPOSALS.filter((p) =>
    p.places.some((ref) => {
      const { scheme, value } = placeRef(ref);
      return held.has(`${scheme}:${value}`);
    }),
  );
}

/**
 * On a place's page: the proposals for it to govern itself differently
 * (Veneto alone, Padania, more autonomy), each opening its own page. Several
 * may cover one place and compete; the place's page shows them side by side,
 * none as the place's own.
 */
export default async function PlaceProposals({
  proposals,
  locale,
}: {
  proposals: readonly Proposal[];
  locale: Locale;
}) {
  if (!proposals.length) return null;
  const t = await getTranslations({ locale, namespace: "Proposed" });
  return (
    <section aria-labelledby="proposals" className="space-y-4">
      <h2 id="proposals" className="headline text-2xl text-fg-primary">
        {t("onPlace.title")}
      </h2>
      <p className="text-sm text-fg-secondary">{t("onPlace.intro")}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {proposals.map((p) => (
          <li key={p.slug} className="min-w-0">
            <Link
              href={`/places/proposed/${p.slug}`}
              className="flex h-full flex-col gap-1 rounded-surface border border-default p-4 hover:bg-surface-hover"
            >
              <span className="text-xs font-semibold tracking-label text-fg-tertiary">
                {t(`aim.${p.aim}`)} · {t(`status.${p.status}`)}
              </span>
              <span className="font-semibold text-fg-primary">{p.name}</span>
              <span className="text-sm text-fg-secondary">{p.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
