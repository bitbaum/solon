// experience-exempt: the box is SayIt's Composer, which takes speech
"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import { Composer } from "@bitbaum/chatkit/react";
import { useChatLabels } from "@/components/chat/use-chat-labels";
import { FORMS_ENDPOINT } from "@/components/government/say-it";
import { Link } from "@/i18n/navigation";
import { codeIn, codeSaid } from "@/lib/certificates/rules";
import { saidStore } from "@/lib/certificates/said";
import {
  CERTIFICATE_FORM,
  isWish,
  wishIn,
  wishPath,
  WISHES,
  type Wish,
} from "@/lib/certificates/wish";
import ListenButton from "./listen-button";
import { BIG } from "./look";

/**
 * Say what you want; the answer is a button to the right screen, with what was
 * said filled in there. Where no model answers, the words themselves decide.
 */
export default function SayWish() {
  const t = useTranslations("Certificates");
  const labels = useChatLabels();
  const locale = useLocale();
  const [wish, setWish] = useState<Wish | null>(null);
  const [lost, setLost] = useState(false);
  const form = useAiForm({
    target: CERTIFICATE_FORM.key,
    fields: CERTIFICATE_FORM.fields,
    endpoint: FORMS_ENDPOINT,
    pageContext: () => `Page language: ${locale}`,
    onApplied: (values) => show(values),
  });
  function show(values: Readonly<Record<string, unknown>>) {
    const text = (key: string) => {
      const v = values[key];
      return typeof v === "string" && v.trim() ? v.trim() : undefined;
    };
    if (!isWish(values.want)) return;
    const code = codeIn(text("code") ?? "") ?? undefined;
    const found: Wish = {
      want: values.want,
      ...(code && { code }),
      ...(text("what") && { what: text("what") }),
      ...(text("asks") && { asks: text("asks") }),
      ...(text("price") && { price: text("price") }),
    };
    saidStore.write(JSON.stringify(found));
    setWish(found);
  }
  async function send(words: string) {
    const said = words.trim();
    if (!said || form.busy) return;
    setWish(null);
    setLost(false);
    const code = codeSaid(said);
    if (code) return show({ want: "check", code });
    const result = await form.fill(said);
    if (result.ok) return;
    const want = wishIn(said);
    if (want) show({ want });
    else setLost(true);
  }
  const answer =
    wish &&
    (wish.what && wish.want !== "check"
      ? t(`saidAbout.${wish.want}`, { what: wish.what })
      : t(`said.${wish.want}`));
  return (
    <section className="space-y-5" data-say-wish>
      <Composer
        ariaLabel={t("say")}
        placeholder={t("sayExample")}
        voice={{ transcribeUrl: "/api/transcribe" }}
        labels={labels.composer}
        onSend={(text) => {
          void send(text);
        }}
      />
      <p className="text-sm text-fg-tertiary">{t("sayNote")}</p>
      <div role="status" className="space-y-4">
        {form.busy && <p className="text-lg text-fg-primary">{t("busy")}</p>}
        {lost && !form.busy && <p className="text-lg text-fg-primary">{t("lost")}</p>}
        {wish && !form.busy && (
          <div
            className="space-y-4 rounded-surface border border-default bg-surface-base p-5"
            data-wish={wish.want}
          >
            <p className="text-xl font-semibold text-fg-primary [overflow-wrap:anywhere]">
              {answer}
            </p>
            <Link href={wishPath(wish)} className={`btn-primary ${BIG}`}>
              {t("go")}
            </Link>
            <ListenButton text={answer ?? ""} />
          </div>
        )}
      </div>
      <h2 className="text-lg text-fg-secondary">{t("orPress")}</h2>
      <ul className="space-y-3">
        {WISHES.map((want) => (
          <li key={want}>
            <Link href={wishPath({ want })} className={`btn-secondary ${BIG} flex-col py-4`}>
              <span>{t(`do.${want}`)}</span>
              <span className="text-base font-normal text-fg-secondary">{t(`doHint.${want}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
