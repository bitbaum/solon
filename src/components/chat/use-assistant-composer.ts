"use client";

import { useTranslations } from "next-intl";
import { assistantComposer } from "./composer-config";
import { useChatLabels } from "./use-chat-labels";

/** The assistant's composer in the reader's language, for the chat and for a page's own box. */
export function useAssistantComposer() {
  const t = useTranslations("Chat");
  const labels = useChatLabels();
  return assistantComposer(labels, {
    attach: t("attachMenu.any"),
    file: t("attachMenu.anyFile"),
    wrongType: (name) => t("attachNotes.wrongTypeAny", { name }),
    pagesLeftOut: (shown, all) => t("attachNotes.pagesLeftOut", { shown, all }),
  });
}
