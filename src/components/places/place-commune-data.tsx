import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { EXPLORE_COLUMNS } from "@/lib/places/explore";
import { DECIDING_QUESTION, voteTitle, type PlaceVote } from "@/lib/places/federal-votes";
import type { PlaceNumber } from "@/lib/places/place-numbers";
import type { PlacesTranslator } from "./translator";

/** Votes shown before the rest fold away. */
const FIRST_VOTES = 8;

interface PlaceCommuneDataProps {
  place: string;
  /** The place's FSO number, to mark it on the explorer's plot. */
  code: string | null;
  numbers: readonly PlaceNumber[];
  votes: readonly PlaceVote[];
  locale: Locale;
  t: PlacesTranslator;
}

/**
 * A place's own figures among its peers, and how it voted on every federal
 * proposal beside the country. Shown where the place has either; each leads to
 * the explorer, where the same figures sit beside every other place's.
 */
export default function PlaceCommuneData({
  place,
  code,
  numbers,
  votes,
  locale,
  t,
}: PlaceCommuneDataProps) {
  if (numbers.length === 0 && votes.length === 0) return null;
  const pct = (v: number) =>
    `${v.toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`;
  const hl = code ? `&hl=${code}` : "";
  // With the country: the place's majority the same way as the people's.
  // The question between an initiative and its counter-proposal has no yes or no: left out.
  const decided = votes.filter((v) => v.vote.kind !== DECIDING_QUESTION);
  const along = decided.filter((v) => v.yesPercent > 50 === (v.vote.yesPercent ?? 0) > 50);
  const first = votes.slice(0, FIRST_VOTES);
  const rest = votes.slice(FIRST_VOTES);
  const voteRow = ({ vote, yesPercent }: PlaceVote) => (
    <tr key={vote.id} className="border-t border-subtle align-top">
      <td className="py-1.5 pr-3 text-fg-tertiary tabular-nums whitespace-nowrap">{vote.date}</td>
      <th scope="row" className="py-1.5 pr-3 text-left font-normal">
        <Link
          rel="nofollow"
          href={`/places/explore?x=population&y=vote-${vote.id}&sort=vote-${vote.id}${hl}#plot`}
          className="text-fg-primary hover:underline"
        >
          {voteTitle(vote, locale)}
        </Link>
      </th>
      <td
        className={`py-1.5 pr-3 text-right tabular-nums ${yesPercent > 50 ? "text-fg-primary" : "text-fg-secondary"}`}
      >
        {pct(yesPercent)}
      </td>
      <td className="py-1.5 text-right tabular-nums text-fg-tertiary">
        {pct(vote.yesPercent ?? 0)}
      </td>
    </tr>
  );
  const table = (list: readonly PlaceVote[]) => (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-fg-tertiary">
            <th className="py-1 pr-3 font-normal">{t("communeData.date")}</th>
            <th className="py-1 pr-3 font-normal">{t("communeData.proposal")}</th>
            <th className="py-1 pr-3 text-right font-normal">{t("communeData.here")}</th>
            <th className="py-1 text-right font-normal">{t("communeData.country")}</th>
          </tr>
        </thead>
        <tbody>{list.map(voteRow)}</tbody>
      </table>
    </div>
  );

  return (
    <section
      aria-labelledby="place-numbers"
      className="space-y-6 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-numbers" className="font-semibold text-fg-primary">
        {t("communeData.title", { place })}
      </h2>
      {numbers.length > 0 && (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {numbers.map((n) => (
            <div key={n.column.key}>
              <dt className="text-sm text-fg-secondary">
                {n.column.variant === undefined
                  ? t(`explore.columns.${n.column.key as (typeof EXPLORE_COLUMNS)[number]["key"]}`)
                  : t("explore.partyColumn", {
                      party: t(
                        `explore.columns.${n.column.key as (typeof EXPLORE_COLUMNS)[number]["key"]}`,
                      ),
                    })}
              </dt>
              <dd className="text-lg text-fg-primary tabular-nums">
                {n.column.percent
                  ? pct(n.value)
                  : n.value.toLocaleString(locale, {
                      maximumFractionDigits: n.column.decimals ?? 0,
                      minimumFractionDigits: n.column.decimals ?? 0,
                    })}
                <span className="ml-2 text-sm text-fg-tertiary">
                  {t("communeData.rank", {
                    rank: n.rank.toLocaleString(locale),
                    of: n.of.toLocaleString(locale),
                    year: n.year,
                  })}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {votes.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-fg-primary">
            {t("communeData.votesTitle", { place })}
          </h3>
          <p className="text-sm text-fg-secondary">
            {t("communeData.along", {
              place,
              along: along.length,
              count: decided.length,
            })}
          </p>
          {table(first)}
          {rest.length > 0 && (
            <details>
              <summary className="cursor-pointer text-sm text-fg-primary">
                {t("communeData.moreVotes", { count: rest.length })}
              </summary>
              <div className="mt-3">{table(rest)}</div>
            </details>
          )}
        </div>
      )}
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link
          rel="nofollow"
          href={`/places/explore?${code ? `hl=${code}` : ""}#plot`}
          className="text-fg-primary hover:underline"
        >
          {t("communeData.explore")} →
        </Link>
        {votes.length > 0 && (
          <Link href="/places/votes" className="text-fg-primary hover:underline">
            {t("communeData.allVotes")} →
          </Link>
        )}
      </p>
    </section>
  );
}
