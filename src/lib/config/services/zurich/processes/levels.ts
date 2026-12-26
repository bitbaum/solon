/**
 * Which level decides each dealing told in this directory; the rest are the
 * City of Zürich's. A dealing of the canton must be right for a reader in
 * Winterthur too.
 */
import { CANTON_MORE } from "./canton-more";

export const CANTON_IDS: ReadonlySet<string> = new Set([
  "sole-business",
  "gmbh",
  "association",
  "asylum-work",
  "driving-licence-exchange",
  "learner-permit",
  "register-car",
  "victim-support",
  "paternity",
  "maternity-pay",
  "child-allowance",
  "name-change",
  "care-directive",
  "unemployment",
  "health-insurance",
  "premium-reduction",
  "pension",
  "scholarship",
  "residence-permit",
  "family-reunion",
  "settlement-permit",
  ...CANTON_MORE.map((p) => p.id),
]);
/** The same wherever in Switzerland one lives. */
export const SWISS_IDS: ReadonlySet<string> = new Set(["crisis"]);
