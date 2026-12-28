/**
 * A question from a town two authorities claim. What each of them offers is
 * written out (lib/config/places/serving.ts), so a passport or a birth
 * certificate is answered at once from both, without a model: none may lean to
 * one side, leave the other out, or forget what asking can cost.
 */
import { type Locale } from "@/i18n/routing";
import {
  servingByKey,
  servingFor,
  type Matter,
  type Offer,
  type Serving,
} from "@/lib/config/places/serving";
import { townOf } from "@/lib/config/places/towns";
import { textIn } from "@/lib/config/services/types";
import type { DealingCard } from "./events";
import type { KnownSource } from "./page";

export function servingAt(path: string): Serving | null {
  const town = townOf(path.slice(1));
  if (town) return "serving" in town ? servingByKey(town.serving) : null;
  return path.startsWith("/places/") ? servingFor(path.slice("/places/".length)) : null;
}

const ASKED: Record<Matter, RegExp> = {
  identity:
    /passport|identity (card|paper)|\bid card|reisepass|\bpass\b|ausweis|passeport|carte d'identité|passaporto|carta d'identità|паспорт|удостоверени|护照|身份证|パスポート|身分証|여권|신분증/iu,
  birth:
    /birth|newborn|geburt|naissance|nascita|рожд|родил|новорожд|出生|新生儿|赤ちゃん|출생|아기/iu,
  business:
    /(start|open|register|found).*(business|company|shop|firm)|self-?employed|(firma|geschäft|unternehmen).*(gründen|eröffnen|anmelden)|selbständig|créer.*entreprise|aprire.*(attività|azienda)|(открыть|зарегистрировать|начать).*(бизнес|дело|фирм|ип\b)|самозанят|предпринимат|开(办|公司|店)|起業|会社を|창업|사업/iu,
  doctor:
    /doctor|hospital|surgery|medical|arzt|ärzt|spital|krankenhaus|médecin|hôpital|medico|ospedale|врач|больниц|лечени|операци|医生|医院|医者|病院|의사|병원/iu,
  legal:
    /lawyer|legal (help|aid|advice)|anwalt|anwält|rechtshilfe|rechtsberatung|avocat|aide juridique|avvocat|assistenza legale|юрист|адвокат|правов\p{L}* помощ|律师|法律援助|弁護士|변호사|법률/iu,
};
export const matterAsked = (serving: Serving, question: string): Matter | null =>
  serving.matters.find((m) => ASKED[m].test(question)) ?? null;

const offerLine = (offer: Offer, locale: string): string =>
  [offer.how, offer.bring, offer.fee, offer.time]
    .flatMap((x) => (x ? [textIn(x, locale).replace(/\.$/, "")] : []))
    .join(". ") + ".";

interface Words {
  matter: (m: Matter) => string;
  careful: string;
  unread: string;
}

/** Both sides on one matter, in the order the page has them, and the way to it. */
export function servingAnswer(
  serving: Serving,
  matter: Matter,
  path: string,
  locale: Locale,
  words: Words,
): { text: string; cards: DealingCard[] } {
  const sides = [...serving.sides].sort((a, b) =>
    textIn(a.name, locale).localeCompare(textIn(b.name, locale), locale),
  );
  return {
    text: [
      `**${words.matter(matter)}**`,
      ...sides.map((s) => {
        const offer = s.offers[matter];
        return `**${textIn(s.name, locale)}:** ${offer ? offerLine(offer, locale) : words.unread}`;
      }),
      words.careful,
    ].join("\n\n"),
    cards: [{ href: `${path}#matter-${matter}`, title: words.matter(matter) }],
  };
}

/** Everything written out for the town, for a question about anything else. */
export const servingSources = (serving: Serving, path: string): KnownSource[] =>
  serving.sides.flatMap((s) => [
    {
      text: `${s.name.en} holds this place to be its own; another authority does too. Neither is right or wrong here: name both. Contacts: ${s.contacts
        .map((c) => [c.name.en, c.phone, c.url].filter(Boolean).join(", "))
        .join("; ")}. ${s.risks.map((r) => r.text.en).join(" ")}`.slice(0, 1150),
      href: `${path}#both-sides`,
    },
    ...serving.matters.flatMap((m) => {
      const offer = s.offers[m];
      return offer
        ? [
            {
              text: `${s.name.en}, ${m}: ${offerLine(offer, "en")}`,
              href: `${path}#matter-${m}`,
            },
          ]
        : [];
    }),
  ]);
