/**
 * One mail to Solon's owner each time somebody new joins a plan's waitlist,
 * so an address is read when it arrives, not found weeks later in a table.
 *
 * Cost: one mail per new row, nothing on a timer and no model call. A repeat
 * ("already on the list") sends nothing. So that a flood of sign-ups cannot
 * become a flood of mail, at most `MAX_PER_HOUR` go out per hour from one
 * process; the rest are still stored and counted in the next mail that goes.
 *
 * Without a mail transport configured (`RESEND_API_KEY` or SMTP) nothing is
 * sent and nothing fails: the row is stored either way.
 */
import { isMailConfigured, sendMail, type MailMessage } from "@bitbaum/mail-kit";
import type { WaitlistEntry } from "@bitbaum/paykit/plans";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site-config";

const MAX_PER_HOUR = 20;
const HOUR_MS = 3_600_000;

type Send = (message: MailMessage) => Promise<unknown>;

type State = { windowStart: number; sent: number; held: number };
const state: State = { windowStart: 0, sent: 0, held: 0 };

/** The owner's mail for one new waitlist row; `held` rows were stored without a mail of their own. */
export function waitlistMail(entry: WaitlistEntry, held = 0): MailMessage {
  const lines = [
    `${entry.email} asked to be told when "${entry.tier}" opens.`,
    "",
    `Language: ${entry.locale ?? "not given"}`,
    `Asked from: ${entry.source ?? "not given"}`,
    ...(held ? ["", `${held} more joined in the last hour without a mail of their own.`] : []),
    "",
    `Plans: ${SITE_URL}/pricing`,
    "The addresses are in the plan_waitlist table.",
  ];
  return {
    to: process.env.SOLON_WAITLIST_NOTIFY || CONTACT_EMAIL,
    subject: `Solon waitlist: ${entry.tier}`,
    text: lines.join("\n"),
    replyTo: entry.email,
  };
}

/**
 * Tell the owner about a new row. Never throws and never delays the answer to
 * the person who joined: the caller does not wait for it.
 */
export async function notifyWaitlist(
  entry: WaitlistEntry,
  opts: { now?: number; send?: Send; configured?: boolean; state?: State } = {},
): Promise<"sent" | "held" | "off"> {
  const configured = opts.configured ?? isMailConfigured();
  if (!configured) return "off";
  const now = opts.now ?? Date.now();
  const s = opts.state ?? state;
  if (now - s.windowStart >= HOUR_MS) {
    s.windowStart = now;
    s.sent = 0;
  }
  if (s.sent >= MAX_PER_HOUR) {
    s.held++;
    return "held";
  }
  s.sent++;
  const held = s.held;
  s.held = 0;
  try {
    await (opts.send ?? sendMail)(waitlistMail(entry, held));
  } catch {
    // A mail that did not go is not the visitor's problem; the row is stored.
  }
  return "sent";
}
