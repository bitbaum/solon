"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Composer } from "@bitbaum/chatkit/react";
import type { FirstMessage } from "@/components/assistant/assistant-chat";
import {
  askAssistant,
  assistantOnPage,
  hasRoomBeside,
  openAssistant,
} from "@/components/assistant/open-assistant";
import { onAskHere } from "@/components/government/ask-here";
import { useAssistantComposer } from "@/components/chat/use-assistant-composer";

const AssistantChat = dynamic(() => import("@/components/assistant/assistant-chat"), {
  ssr: false,
});

const EXAMPLES = ["moving", "rent", "driving", "job", "food", "letter"] as const;

/**
 * "What do you need?": typed, spoken, or a letter held to the camera. The
 * site's assistant answers here, on the page; a reader who follows one of its
 * links finds the same conversation in the corner of the next page.
 */
export default function GovernmentFinder({
  about,
  examples = true,
  onPhoto = false,
}: {
  /** The government's page, where the box stands on another. */
  about?: string;
  /** Things to press under the box; a page that has its own leaves them out. */
  examples?: boolean;
  /** The box stands on a photograph, where words of its own are light in any theme. */
  onPhoto?: boolean;
}) {
  const t = useTranslations("Government");
  const composer = useAssistantComposer();
  const [first, setFirst] = useState<FirstMessage | null>(null);
  const asked = first !== null;
  const box = useRef<HTMLDivElement>(null);
  // The answer takes a phone's whole screen, as in any app for messages; elsewhere it stands here.
  const say = useCallback(
    (message: FirstMessage) =>
      hasRoomBeside() ? setFirst(message) : askAssistant({ first: message, about }),
    [about],
  );
  // Said by a button of the page.
  useEffect(
    () =>
      onAskHere((text) => {
        say({ text });
        if (hasRoomBeside()) box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }),
    [say],
  );
  useEffect(() => {
    if (!asked) return;
    assistantOnPage(true);
    return () => assistantOnPage(false);
  }, [asked]);

  if (first)
    return (
      <div ref={box} className="solon-chat scroll-mt-24" data-government-finder>
        <AssistantChat
          // Another button pressed is another question.
          key={first.text}
          first={first}
          about={about}
          onFollow={() => {
            // The corner takes the conversation over once this page is gone.
            if (hasRoomBeside()) setTimeout(openAssistant, 600);
          }}
        />
      </div>
    );
  return (
    <div ref={box} className="scroll-mt-24 space-y-4" data-government-finder>
      <Composer
        ariaLabel={t("ask")}
        placeholder={t("example")}
        {...composer}
        onSend={(text, attachments) => say({ text, attachments })}
      />
      {examples && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => say({ text: t(`examples.${key}`) })}
              className="btn-secondary min-h-11"
            >
              {t(`examples.${key}`)}
            </button>
          ))}
        </div>
      )}
      <p className={`text-xs md:text-sm text-fg-secondary ${onPhoto ? "dark" : ""}`}>
        {t("askNote")}
      </p>
    </div>
  );
}
