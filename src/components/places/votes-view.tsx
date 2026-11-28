import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import {
  DECIDING_QUESTION,
  FEDERAL_VOTES,
  upcomingVotes,
  voteEventPath,
  voteTitle,
  type FederalVote,
} from "@/lib/places/federal-votes";
import type { PlacesTranslator } from "./translator";

/**
 * /places/votes: the federal popular votes, by vote day. Each proposal shows
 * the people's yes, the cantons where both were needed, and the outcome, and
 * opens the explorer with every commune's result.
 */
export default function VotesView({ locale, t }: { locale: Locale; t: PlacesTranslator }) {
  const pct = (v: number) =>
    `${v.toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`;
  const day = (date: string) =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const counted = FEDERAL_VOTES.filter((v) => v.counted);
  const days = [...new Set(counted.map((v) => v.date))];
  const upcoming = upcomingVotes();
  const accepted = counted.filter((v) => v.accepted).length;

  const proposal = (v: FederalVote) => (
    <li key={v.id} className="space-y-1 border-t border-subtle pt-3">
      <Link
        rel="nofollow"
        href={`/places/explore?x=population&y=vote-${v.id}&sort=vote-${v.id}#plot`}
        className="text-fg-primary hover:underline"
      >
        {voteTitle(v, locale)}
      </Link>
      <p className="mb-0 text-sm text-fg-secondary">
        {v.kind === DECIDING_QUESTION ? (
          t("votes.deciding", { share: pct(v.yesPercent ?? 0) })
        ) : (
          <>
            <span className={v.accepted ? "font-semibold text-fg-primary" : "font-semibold"}>
              {t(v.accepted ? "votes.accepted" : "votes.rejected")}
            </span>
            {" · "}
            {t("votes.yes", { yes: pct(v.yesPercent ?? 0) })}
          </>
        )}
        {v.cantons
          ? ` · ${t("votes.cantons", {
              yes: v.cantons.yes.toLocaleString(locale),
              no: v.cantons.no.toLocaleString(locale),
            })}`
          : ""}
        {v.turnoutPercent !== undefined
          ? ` · ${t("votes.turnout", { turnout: pct(v.turnoutPercent) })}`
          : ""}
        {v.provisional ? ` · ${t("votes.provisional")}` : ""}
      </p>
      {voteEventPath(v) && (
        <Link href={voteEventPath(v)!} className="text-sm text-fg-secondary underline">
          {t("votes.event")}
        </Link>
      )}
    </li>
  );

  return (
    <PageLayout title={t("votes.title")} kicker={t("index.title")} description={t("votes.intro")}>
      <div className="min-w-0 max-w-3xl space-y-10">
        <p className="text-sm text-fg-secondary">
          {t("votes.summary", { count: counted.length, days: days.length, accepted })}
        </p>
        {upcoming.length > 0 && (
          <section
            aria-labelledby="votes-next"
            className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <h2 id="votes-next" className="mb-3 font-semibold text-fg-primary">
              {t("votes.next", { date: day(upcoming[0]!.date) })}
            </h2>
            <ul className="space-y-2 text-sm">
              {upcoming.map((v) => (
                <li key={v.id} className="text-fg-primary">
                  {upcoming.some((o) => o.date !== v.date) ? `${day(v.date)}: ` : ""}
                  {voteTitle(v, locale)}
                </li>
              ))}
            </ul>
          </section>
        )}
        {days.map((date) => (
          <section key={date} aria-labelledby={`day-${date}`} className="space-y-3">
            <h2 id={`day-${date}`} className="font-semibold text-fg-primary">
              {day(date)}
            </h2>
            <ul className="space-y-3">{counted.filter((v) => v.date === date).map(proposal)}</ul>
          </section>
        ))}
        <p className="text-sm text-fg-tertiary">{t("votes.source")}</p>
        <p className="text-sm">
          <Link href="/places/explore" className="text-fg-primary hover:underline">
            {t("votes.explore")} →
          </Link>
        </p>
      </div>
    </PageLayout>
  );
}
