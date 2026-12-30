import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isDeliverable } from "@bitbaum/accountkit/auth";
import { createAuthRuntime } from "@bitbaum/accountkit/auth/next";
import { dbConfigured, getDb } from "@/lib/db/client";
import { authMail, authSite } from "./mail";

export { authSite, mailConfigured } from "./mail";

/**
 * Accounts on Solon — the fleet's one account system
 * (@bitbaum/accountkit/auth). A person signs up here with an email and a
 * password, a passkey, or "Continue with OrangeCat"; an OrangeCat account is
 * one way in, never a requirement.
 *
 * A session says who you are; it grants nothing by itself. A seat you hold
 * lets you act with one click (proof ACCOUNT, recorded as exactly that), or
 * you sign an act with your own Bitcoin key (proof BIP137) so anyone can
 * re-verify it — see lib/auth/actor.ts. Either way the seat is looked up
 * fresh from the members table on every request.
 *
 * Seats were keyed on the OrangeCat actor id before Solon had accounts.
 * `legacyIdentityProvider` keeps it that way for everyone whose first way in
 * was OrangeCat, so their seats, votes and Loki grants stay theirs with no
 * data migration. Everyone else is their account id.
 */

export const { GET, POST, getSession, requireUser, authStatus, getAuth } = createAuthRuntime({
  site: authSite,
  mail: authMail,
  isDatabaseConfigured: () => dbConfigured(),
  getDatabase: () => getDb(),
  legacyIdentityProvider: "orangecat",
  identify: "clear",
  // A person's public profiles go with their account, and nobody acts for their certificates
  // any more; loaded then, so sign-in does not carry them.
  onAccountDeleted: async ({ userId }) => {
    await (await import("@/lib/people/store")).deleteProfilesOf(getDb(), userId);
    await (await import("@/lib/certificates/store")).leaveCertifier(getDb(), userId);
  },
});

const issuer = (process.env.ORANGECAT_OAUTH_ISSUER ?? "https://orangecat.ch").replace(/\/$/, "");

/** Where a person who came in through OrangeCat manages that account. */
export const orangecatSettingsUrl = new URL("/settings", issuer).toString();

/**
 * False when this deployment has no database or no session secret. The nav
 * then hides the sign-in control rather than offering one that cannot work.
 */
export const authEnabled = authStatus().ready;

/** The signed-in person as the rest of Solon reads them. */
export interface SolonSession {
  /** The id every seat, vote and grant uses (see legacyIdentityProvider above). */
  actorId: string;
  /** The account system's own id, the one it names when the account is deleted. */
  accountId: string;
  user: {
    name: string | null;
    email: string | null;
    /** Whether they opened the link sent to that address. */
    emailConfirmed: boolean;
    image: string | null;
  };
}

/**
 * The current session, or null. An address that cannot receive mail (one
 * invented for a person who came in without one) is never passed on as an
 * email.
 */
export async function auth(): Promise<SolonSession | null> {
  const session = await getSession();
  if (!session) return null;
  const { user } = session;
  return {
    actorId: user.actorId,
    accountId: user.id,
    user: {
      name: user.name || null,
      email: isDeliverable(user.email) ? user.email : null,
      emailConfirmed: user.emailVerified === true,
      image: user.image ?? null,
    },
  };
}

/** End the session and go where the caller asked. */
export async function signOut(options: { redirectTo: string }): Promise<never> {
  try {
    await getAuth().api.signOut({ headers: await headers() });
  } catch {
    // Already signed out, or accounts unavailable: either way, go on.
  }
  redirect(options.redirectTo);
}
