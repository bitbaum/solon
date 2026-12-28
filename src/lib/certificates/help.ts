import { getTranslations } from "next-intl/server";
import type { DealingCard } from "@/lib/assistant/events";
import type { Locale } from "@/i18n/routing";
import { codeSaid } from "./rules";
import { wishIn, wishPath } from "./wish";

/** A question about who gives one, or where, is not an offer to give one. */
const ASKS_WHO =
  /\b(who|where|which|wer|wo|welche\p{L}*|qui|où|quel\p{L}*|chi|dove|quale)\b|кто|где|как(ой|ая|ое)|谁|哪|誰|どこ|누가|어디/iu;

/**
 * The assistant's answer to somebody with a code, or who wants to give
 * certificates: one line and the button. Everything else about certificates
 * may mean one of the state's, and is the assistant's to work out.
 */
export async function certificateHelp(
  question: string,
  locale: Locale,
): Promise<{ text: string; cards: DealingCard[] } | null> {
  if (question.length > 300) return null;
  const code = codeSaid(question) ?? undefined;
  const offers = wishIn(question) === "give" && !ASKS_WHO.test(question);
  if (!code && !offers) return null;
  const want = code ? "check" : "give";
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return {
    text: t(`said.${want}`),
    cards: [
      { href: wishPath({ want, code }), title: t(`do.${want}`), detail: t(`doHint.${want}`) },
    ],
  };
}
