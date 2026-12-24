import { mailConfigured } from "@/lib/auth";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { authLabelsFor, isDeliverable, signInMethods } from "@bitbaum/accountkit/auth";
import { SolonAccount } from "@/components/auth/account-screens";
import { Link, getPathname, redirect } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { getAuth, getSession } from "@/lib/auth";
import { membershipsForActor } from "@/lib/auth/recognition";
import PersonLinks from "@/components/people/person-links";
import MyPlacesList from "@/components/places/my-places-list";
import PageLayout from "@/components/ui/page-layout";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { waitingFor } from "@/lib/domain/belonging";
import { ownParts, ownProfiles } from "@/lib/people/store";
import { setShowBallots } from "./actions";

export const metadata = { title: "Account — Solon" };
export const dynamic = "force-dynamic";

/**
 * A person's own page, around the communities they belong to (design
 * 2026-12-belonging.md): what waits for them, where they live and the law over
 * it, the groups they chose, the laws they want changed and the names they
 * speak under; settings behind one disclosure. A seat still comes from proof (the founding
 * seat, or founding your own organization) or from a vote, never from signing up.
 *
 * The account half is the fleet's shared panel (@bitbaum/accountkit): name,
 * ways to sign in (OrangeCat among them), passkeys, two-step codes, signing
 * out and leaving.
 */
export default async function AccountPage() {
  const locale = toLocale(await getLocale());
  const session = await getSession();

  // Signed out: the sign-in page does this job, and brings them back here.
  if (!session) {
    return redirect({ href: { pathname: "/sign-in", query: { from: "/account" } }, locale });
  }

  const { user } = session;
  const [seats, waiting, parts, names, tp] = await Promise.all([
    membershipsForActor(user.actorId),
    waitingFor(user.actorId),
    ownParts(db, user.actorId),
    ownProfiles(db, placesConfig, session.accountId, locale),
    getTranslations({ locale, namespace: "MyPlaces" }),
  ]);
  const memberships = seats.filter((seat) => seat.status !== "RETIRED");
  const h2 = "headline text-2xl text-fg-primary";
  const accounts = (await getAuth()
    .api.listUserAccounts({ headers: await headers() })
    .catch(() => [])) as { providerId: string }[];

  // Someone who came in through OrangeCat with no address shared has none here yet: say what
  // an email is for, in the reader's words, instead of "add a password sign-in".
  const hasEmail = isDeliverable(user.email);
  const te = await getTranslations({ locale, namespace: "AccountEmail" });
  const labels = authLabelsFor(locale);
  const accountLabels = { ...labels, account: { ...labels.account, noEmail: te("none") } };

  return (
    <PageLayout
      title="Your communities"
      description="The places you live under and the groups you chose: what binds you there, what is being decided, how you change it, and how you leave."
    >
      <div className="max-w-3xl space-y-14">
        {waiting.length > 0 && (
          <section aria-labelledby="waiting" className="space-y-4">
            <h2 id="waiting" className={h2}>
              Waiting for you
            </h2>
            <ul className="divide-y divide-subtle border-y border-subtle">
              {waiting.map((w) => (
                <li key={`${w.kind}-${w.href}`}>
                  <Link
                    href={w.href}
                    className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:underline"
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      <span className="block font-medium text-fg-primary">{w.title}</span>
                      <span className="block text-sm text-fg-tertiary">{w.group.name}</span>
                    </span>
                    <span className="text-sm text-fg-secondary">
                      {w.kind === "seat"
                        ? "Take your seat"
                        : `Vote until ${w.closesAt?.slice(0, 10)}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="live" className="space-y-4">
          <h2 id="live" className={h2}>
            Where you live
          </h2>
          <MyPlacesList />
          <p className="text-sm text-fg-tertiary">{tp("private")}</p>
        </section>

        <section aria-labelledby="groups" className="space-y-4">
          <h2 id="groups" className={h2}>
            Your groups
          </h2>
          {memberships.length > 0 ? (
            <ul className="space-y-4">
              {memberships.map((member) => (
                <li
                  key={member.id}
                  className="bg-surface-base border border-default rounded-surface p-5"
                >
                  <Link
                    href={`/orgs/${member.organization.slug}`}
                    className="text-lg font-semibold text-fg-primary hover:underline"
                  >
                    {member.organization.name}
                  </Link>
                  <p className="mt-1 text-sm text-fg-secondary">
                    You are {member.displayName} there.{" "}
                    {member.bitcoinAddress
                      ? "You vote by signing with your Bitcoin key."
                      : "You vote with one click."}
                    {/* The weight is a decimal ("1.00"): compared as a number, written without trailing zeros. */}
                    {Number(member.votingWeight.toString()) !== 1
                      ? ` Your vote counts ${Number(member.votingWeight.toString())} times.`
                      : ""}
                  </p>
                  <form
                    action={setShowBallots}
                    className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-default pt-4"
                  >
                    <input type="hidden" name="memberId" value={member.id} />
                    <input type="hidden" name="show" value={member.showBallots ? "0" : "1"} />
                    <p className="text-sm text-fg-secondary">
                      {member.showBallots
                        ? "Others can see how you voted."
                        : "Others see that you voted, not how."}
                    </p>
                    <button type="submit" className="text-sm text-fg-primary underline">
                      {member.showBallots ? "Keep my votes private" : "Show how I voted"}
                    </button>
                    <Link
                      href={`/orgs/${member.organization.slug}/members/${member.id}`}
                      className="text-sm text-fg-secondary underline"
                    >
                      Your page in this group
                    </Link>
                  </form>
                  {member.bitcoinAddress && (
                    <p className="mt-3 break-all font-mono text-xs text-fg-tertiary">
                      {member.bitcoinAddress}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-secondary">
              You are in no group yet. You can start one, or join one with an invitation from a
              member.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href="/orgs/new" className="btn-secondary">
              Start a group
            </Link>
            <Link href="/orgs" className="btn-secondary">
              See all groups
            </Link>
          </div>
        </section>

        <section aria-labelledby="voice" className="space-y-4">
          <h2 id="voice" className={h2}>
            The laws you want changed
          </h2>
          {parts.length > 0 ? (
            <ul className="divide-y divide-subtle border-y border-subtle">
              {parts.map(({ proposal, filed }) => (
                <li key={proposal.id}>
                  <Link
                    href={`/law/amendments/${proposal.id}`}
                    className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:underline"
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      <span className="block font-medium text-fg-primary">{proposal.title}</span>
                      <span className="block text-sm text-fg-tertiary">{proposal.actTitle}</span>
                    </span>
                    <span className="text-sm text-fg-secondary">
                      {filed ? "You proposed this" : "You support this"} · {proposal.support.total}{" "}
                      in support
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-secondary">You have not proposed or supported a change yet.</p>
          )}
          <p className="text-sm text-fg-tertiary">
            Only you see this list. The public record does not say these are yours.
          </p>
          <Link href="/change" className="btn-secondary">
            Change a rule
          </Link>
        </section>

        <section aria-labelledby="names" className="space-y-4">
          <h2 id="names" className={h2}>
            The names you speak under
          </h2>
          {names.length > 0 ? (
            <PersonLinks people={names} />
          ) : (
            <p className="text-fg-secondary">
              You speak without a name. If you want to be known, make a public profile. You can have
              several, and nobody else sees that they are yours.
            </p>
          )}
          <Link href="/profiles" className="btn-secondary">
            {names.length > 0 ? "Change your profiles" : "Make a profile"}
          </Link>
        </section>

        <details className="bg-surface-base border border-default rounded-surface">
          <summary className="cursor-pointer list-none p-5 text-base font-semibold text-fg-primary">
            Settings
            <span className="block text-sm font-normal text-fg-secondary">
              {hasEmail
                ? "Your name, your email and the ways you sign in."
                : "Add an email, so you can get back in if you lose this device."}
            </span>
          </summary>
          <div className="border-t border-default p-5">
            {!hasEmail && (
              <p className="mb-5 text-sm leading-relaxed text-fg-secondary">{te("why")}</p>
            )}
            <SolonAccount
              labels={accountLabels}
              methods={signInMethods(process.env, mailConfigured())}
              user={{
                name: user.name ?? "",
                email: isDeliverable(user.email) ? user.email : null,
                emailVerified: Boolean(user.emailVerified),
                role: user.role ?? "customer",
                twoFactorEnabled: Boolean(user.twoFactorEnabled),
              }}
              linked={accounts.map((a) => a.providerId)}
              accountPath={getPathname({ href: "/account", locale })}
              homePath={getPathname({ href: "/", locale })}
            />
            <p className="mt-6 text-xs text-fg-tertiary">
              Account id <span className="font-mono break-all">{user.actorId}</span>
            </p>
          </div>
        </details>
      </div>
    </PageLayout>
  );
}
