/** Which finished message fits what a person said, and that message as the browser needs it. */
import { READY, type Country, type Ready } from "@/lib/config/services/ready";
import { textIn } from "@/lib/config/services/types";
import { lineOf, type Government } from "./governments";
import type { FormTarget } from "@bitbaum/ai-kit/forms";
import { HONEST } from "./forms";
import { readyForm, type ReadyView } from "./ready-text";

/** By message, what a model may write into it: the person's facts and nothing the wording says already. */
export const READY_FORMS: readonly FormTarget[] = READY.map((r) => ({
  ...readyForm(r.id),
  name: r.title.en,
  instructions: [
    ...HONEST,
    `Write one to three short German sentences in the first person, with only this: ${r.what}`,
    "Leave out everything else: no greeting, no request, no deadline, no law, no name.",
  ],
}));

const COUNTRY: Readonly<Record<string, Country>> = { switzerland: "ch", liechtenstein: "li" };
const countryOf = (government: Government): Country | null =>
  lineOf(government).flatMap((g) => COUNTRY[g.id] ?? [])[0] ?? null;

const appliesIn = (ready: Ready, government: Government): boolean => {
  const country = countryOf(government);
  return (
    country !== null &&
    ready.law[country] !== undefined &&
    (!ready.place || ready.place === government.id)
  );
};
const viewOf = (ready: Ready, government: Government, locale: string): ReadyView => ({
  id: ready.id,
  title: textIn(ready.title, locale),
  does: textIn(ready.does, locale),
  to: ready.to,
  ...(ready.email ? { email: ready.email } : {}),
  signed: ready.signed === true,
  example: textIn(ready.example, locale),
  subject: ready.subject,
  text: ready.text.replace(" ({law})", (whole) => {
    const law = ready.law[countryOf(government)!];
    return law ? whole.replace("{law}", law) : "";
  }),
});

/** A long text is a letter to be read, not a thing to be done. */
const SAID_MAX = 400;
/** What this place's people can have done about what was said; null where nothing fits. */
export function readySaid(said: string, government: Government, locale: string): ReadyView | null {
  if (said.length > SAID_MAX) return null;
  const ready = READY.find(
    (r) => appliesIn(r, government) && r.said.test(said) && (!r.and || r.and.test(said)),
  );
  return ready ? viewOf(ready, government, locale) : null;
}
/** The message that settles this dealing. */
export function readyFor(
  dealing: string,
  government: Government,
  locale: string,
): ReadyView | null {
  const ready = READY.find((r) => r.dealings?.includes(dealing) && appliesIn(r, government));
  return ready ? viewOf(ready, government, locale) : null;
}
/** The message that settles the first of these dealings, for an answer that rests on them. */
export function readyIn(
  cards: readonly { href: string }[],
  government: Government | null,
  locale: string,
): { ready?: ReadyView } {
  const [, dealing] =
    /\/do\/([^/]+)$/.exec(cards.find((c) => c.href.includes("/do/"))?.href ?? "") ?? [];
  const ready = government && dealing ? readyFor(dealing, government, locale) : null;
  return ready ? { ready } : {};
}
