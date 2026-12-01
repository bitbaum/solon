import { Link } from "@/i18n/navigation";
import { DECLARE_HREF, type ChainPlace, type PlaceSplit } from "@/lib/places/place-fund";
import type { PlacesTranslator } from "./translator";

/**
 * "Choose who you pay": the people's fund of this place and of every place it
 * lies in, each to give to (on OrangeCat) or to start; and what the people
 * here would choose. Voluntary, on top of what the law takes, never instead:
 * the section says so.
 */
export default function PlaceFunds({
  place,
  chain,
  split,
  t,
}: {
  place: string;
  /** This place first, then each place it lies in. */
  chain: readonly ChainPlace[];
  split: PlaceSplit | null;
  t: PlacesTranslator;
}) {
  return (
    <section
      aria-labelledby="place-fund"
      data-place-fund
      className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-fund" className="scroll-mt-24 font-semibold text-fg-primary">
        {t("fund.title")}
      </h2>
      <p className="mt-1 text-sm text-fg-secondary">{t("fund.lead", { place })}</p>
      <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
        {chain.map((p) => (
          <li key={p.id} className="min-w-0 py-3" data-fund-place={p.path ?? p.id}>
            <p className="font-semibold text-fg-primary">
              {p.name}
              {p.level && <span className="font-normal text-fg-tertiary"> · {p.level}</span>}
            </p>
            {p.funds.length > 0 ? (
              <ul className="mt-1 space-y-1 text-sm">
                {p.funds.map((f) => (
                  <li key={f.slug}>
                    {f.giveHref ? (
                      <a
                        href={f.giveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-give={f.slug}
                        className="font-semibold text-fg-primary underline underline-offset-4"
                      >
                        {t("fund.give", { fund: f.name })} ↗
                      </a>
                    ) : (
                      <Link href={`/orgs/${f.slug}`} className="text-fg-secondary hover:underline">
                        {t("fund.noWallet", { fund: f.name })}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-fg-secondary">
                {t("fund.noFund")}
                {p.path && (
                  <>
                    {" · "}
                    <Link
                      href={`/orgs/new?${new URLSearchParams({ place: p.path, kind: "local_fund" }).toString()}`}
                      rel="nofollow"
                      className="font-semibold text-fg-primary hover:underline"
                    >
                      {t("fund.start", { place: p.name })}
                    </Link>
                  </>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 text-sm" data-place-split>
        <p className="font-semibold text-fg-primary">{t("fund.splitTitle", { place })}</p>
        <p className="mt-1 text-fg-secondary">
          {split
            ? t("fund.split", {
                locality: split.locality,
                region: split.region,
                nation: split.nation,
                count: split.count,
              })
            : t("fund.noSplit", { place })}
        </p>
        <a
          href={DECLARE_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block font-semibold text-fg-primary underline underline-offset-4"
        >
          {t("fund.declare")} ↗
        </a>
      </div>
      <p className="mt-3 text-xs text-fg-tertiary">{t("fund.caveat")}</p>
    </section>
  );
}
