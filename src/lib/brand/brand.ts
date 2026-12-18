/**
 * Who Solon is, written once (@bitbaum/design-tokens, "The brand contract").
 * The header, the footer, the share card and the site's address read the
 * name, domain and contact from here; `design-tokens-brand-check` (in
 * `verify`) counts the name typed anywhere else and only lets it fall.
 *
 * Every value is what the live site shows: the home page's hero (promise,
 * promiseHow) and the footer's address. The words a reader sees in another
 * language stay in messages/<locale>.json.
 */
import { defineBrand } from "@fleet/design-tokens/brand";

export const brand = defineBrand({
  name: "Solon",
  slug: "solon",
  domain: "solon.orangecat.ch",
  promise: "Decide together. In the open.",
  promiseHow:
    "Read the law that applies where you are, and ask it questions. Run your group under the rules it chooses — proposals, votes and the books, in the open, from anywhere.",
  // Where this deployment actually serves (a preview, a local build); the domain otherwise.
  url: process.env.NEXT_PUBLIC_APP_URL || undefined,
  contactEmail: "cato@orangecat.ch",
});
