/**
 * What Solon offers and what each tier costs. The one place a price is written.
 *
 * WHO PAYS FOR WHAT. Solon has two kinds of user, and they pay for different
 * things:
 *
 * - A READER asks what the law says. Reading and searching the law, and asking
 *   with the free models or their own key, cost Solon little and stay free:
 *   that is the public record, and it is what brings people here. What costs
 *   money is a strong model's answer: one question is several model calls
 *   (plan, check, research, write). So a reader's subscription buys answers by
 *   a stronger model, counted per month. `plus` is for a person, `pro` for
 *   someone whose work is the law and who also reaches it from their own tools
 *   (the API and MCP).
 * - A GROUP decides on Solon. Proposals, votes and the record stay free, so a
 *   group can start without asking anybody. `organization` pays for what saves
 *   a group's officers time: the governance agent and the stronger model for
 *   its members. A town or a large organization is set up together with us and
 *   priced by agreement (/hire).
 *
 * NOTHING IS ON SALE YET. Solon has no payment account. The paid tiers are
 * `waitlist`: the page shows the price we plan to charge and takes an address
 * (owner, 2026-11-30). A tier goes on sale by changing its `access` to
 * `checkout` once a provider is connected (`@bitbaum/paykit`).
 *
 * The prices are the owner's to set. Those below were proposed on 2026-11-30;
 * on 2026-12-01 the owner asked to go ahead without changing them. They are
 * still what we PLAN to charge (nothing is sold): change them here and nowhere
 * else.
 */
import type { Tier } from "@bitbaum/paykit/plans";

export const PLAN_IDS = ["free", "plus", "pro", "organization"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type SolonTier = Tier & {
  id: PlanId;
  /** Questions a month the stronger model answers; after them the free models do. */
  strongAnswers?: number;
  /** Where the card's button leads when the tier is not on a waitlist. */
  href?: string;
};

const chf = (francs: number) => ({ amount: francs * 100, currency: "CHF" });

export const TIERS: readonly SolonTier[] = [
  { id: "free", price: chf(0), period: "month", access: "open", href: "/law/ask" },
  { id: "plus", price: chf(12), period: "month", access: "waitlist", strongAnswers: 60 },
  { id: "pro", price: chf(49), period: "month", access: "waitlist", strongAnswers: 400 },
  { id: "organization", price: chf(79), period: "month", access: "waitlist" },
];

/** Where the plans are shown; the model sheet and the Hire page lead here. */
export const PRICING_HREF = "/pricing";
