"use client";

import { useSpeech } from "@bitbaum/chatkit/react";
import { useTranslations } from "next-intl";

/** Reads what is on the screen aloud, for whoever would rather hear it. */
export default function ListenButton({ text }: { text: string }) {
  const t = useTranslations("Certificates");
  const speech = useSpeech();
  if (!speech.supported) return null;
  return (
    <button
      type="button"
      className="btn-secondary min-h-12 text-base print:hidden"
      onClick={() => speech.toggle(text)}
    >
      <span aria-hidden="true" className="mr-2">
        {speech.speaking ? "■" : "▶"}
      </span>
      {t(speech.speaking ? "quiet" : "listen")}
    </button>
  );
}
