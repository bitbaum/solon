import { Link } from "@/i18n/navigation";
import type { PlaceGroup } from "@/lib/places/groups";
import type { PlacesTranslator } from "./translator";

/**
 * Who is organising in a place: the groups founded for it or a place inside
 * it, and the way to start one for it. On every place's page, near the top,
 * because a place is its people before it is its statistics.
 *
 * A group here speaks for its members. The section says so, so nobody reads
 * a Quartierverein as Witikon's government.
 */
export default function PlacePeople({
  place,
  path,
  groups,
  total,
  t,
}: {
  place: string;
  /** The place's path, which the founding page takes as `place`. */
  path: string;
  groups: readonly PlaceGroup[];
  total: number;
  t: PlacesTranslator;
}) {
  const start = (kind: "town" | "local_fund") =>
    `/orgs/new?${new URLSearchParams({ place: path, kind }).toString()}`;
  return (
    <section
      aria-labelledby="place-people"
      data-place-people
      className="scroll-mt-24 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-people" className="scroll-mt-24 font-semibold text-fg-primary">
        {t("people.title")}
      </h2>
      <p className="mt-1 text-sm text-fg-secondary">
        {groups.length ? t("people.lead", { place }) : t("people.empty", { place })}
      </p>
      {groups.length > 0 && (
        <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
          {groups.map((g) => (
            <li key={g.slug} className="min-w-0 py-3" data-place-group={g.slug}>
              <Link
                href={`/orgs/${g.slug}`}
                className="font-semibold text-fg-primary hover:underline"
              >
                {g.name}
              </Link>
              <p className="mt-0.5 text-sm text-fg-secondary">
                {[
                  t(`people.kinds.${g.kind}`),
                  g.within ? t("people.within", { place: g.within }) : null,
                  t("people.members", { n: g.members }),
                  g.open ? t("people.open", { n: g.open }) : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {g.description && (
                <p className="mt-1 line-clamp-2 text-sm text-fg-secondary">{g.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      {total > groups.length && (
        <p className="mt-2 text-sm text-fg-tertiary">
          {t("people.more", { n: total - groups.length })}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {/* nofollow: one founding link per place and kind is a crawler's maze. */}
        <Link href={start("town")} rel="nofollow" className="btn-frame">
          {t("people.startTown", { place })}
        </Link>
        <Link href={start("local_fund")} rel="nofollow" className="btn-frame">
          {t("people.startFund", { place })}
        </Link>
      </div>
      <p className="mt-2 text-xs text-fg-tertiary">{t("people.fundNote")}</p>
    </section>
  );
}
