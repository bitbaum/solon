import { mailConfigured } from "@/lib/auth";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { authLabelsFor, isDeliverable, signInMethods } from "@bitbaum/accountkit/auth";
import { SolonAccount } from "@/components/auth/account-screens";
import { Link, getPathname, redirect } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { getAuth, getSession } from "@/lib/auth";
import { membershipsForActor } from "@/lib/auth/recognition";
import { setShowBallots } from "./actions";

export const metadata = { title: "Account — Solon" };
export const dynamic = "force-dynamic";

/**
 * The one personal page, around what a person came to do (design
 * 2026-12-peaceful-change.md §5 G): their groups first, each saying in a
 * sentence how they vote there and whether others see how; then one way in
 * for someone in no group (join, start one, or see the proposed places);
 * settings behind one disclosure. A seat still comes from proof (the founding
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
  const memberships = await membershipsForActor(user.actorId);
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
    <main className="max-w-xl mx-auto px-5 py-16">
      <h1 className="headline text-display-3 text-fg-primary">Your groups</h1>
      <p className="mt-2 mb-8 text-sm text-fg-secondary">
        Where you take part, and how you vote there.
      </p>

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
        <div className="bg-surface-base border border-default rounded-surface p-6">
          <p className="text-base text-fg-primary">You are not in a group yet.</p>
          <p className="mt-1 text-sm text-fg-secondary">
            You can read everything on Solon. To vote, join a group or start one.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/join" className="btn-primary">
              Join a group
            </Link>
            <Link href="/orgs/new" className="btn-secondary">
              Start a group
            </Link>
          </div>
          <Link
            href="/places/proposed"
            className="mt-4 inline-block text-sm text-fg-secondary underline"
          >
            Or see the places people propose to govern differently
          </Link>
        </div>
      )}

      <section className="mt-10 rounded-surface border border-default bg-surface-base p-5">
        <h2 className="text-lg font-semibold text-fg-primary">Your public profiles</h2>
        <p className="mt-1 text-sm text-fg-secondary">
          The names you speak under. You can have several, and nobody else can see they are yours.
        </p>
        <Link href="/profiles" className="mt-3 inline-block text-sm text-fg-primary underline">
          Open your profiles
        </Link>
      </section>

      <section className="mt-4 rounded-surface border border-default bg-surface-base p-5">
        <h2 className="text-lg font-semibold text-fg-primary">Your places</h2>
        <p className="mt-1 text-sm text-fg-secondary">
          What is new where you live and in the places you follow.
        </p>
        <Link href="/my-places" className="mt-3 inline-block text-sm text-fg-primary underline">
          Open your places
        </Link>
      </section>

      {memberships.length > 0 && (
        <Link href="/orgs/new" className="mt-4 inline-block text-sm text-fg-secondary underline">
          Start another group
        </Link>
      )}

      <details className="mt-10 bg-surface-base border border-default rounded-surface">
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
    </main>
  );
}
