import type { ComponentProps } from "react";
import type { ChatApp } from "@bitbaum/chatkit/react";
import { IMAGE_LIMITS, TEXT_ATTACHMENT_LIMITS } from "@/lib/chat/attachments";
import { readPdfFile } from "./read-pdf";
import type { ChatLabels } from "./use-chat-labels";

/**
 * The composer every Solon chat has: the microphone on /api/transcribe (for
 * anyone the chat serves, signed in or not) and the paperclip for text files
 * (the backends read words and text, not pictures, so Files is the only source).
 * Both chats take this; turning either off needs a reason on the line
 * (`// experience-exempt: <why>`), and a test enforces that.
 */
export function chatComposer(
  labels: ChatLabels,
): NonNullable<ComponentProps<typeof ChatApp>["composer"]> {
  return {
    voice: { transcribeUrl: "/api/transcribe" },
    attach: { sources: ["files"], ...TEXT_ATTACHMENT_LIMITS },
    labels: labels.composer,
  };
}

/**
 * The assistant's composer: besides words it takes a photographed letter, a
 * form or a PDF, because that is what people have in their hand when they ask.
 * Its route reads a picture into words before it answers.
 */
export function assistantComposer(
  labels: ChatLabels,
  words: {
    attach: string;
    file: string;
    wrongType: (name: string) => string;
    pagesLeftOut: (shown: number, all: number) => string;
  },
): NonNullable<ComponentProps<typeof ChatApp>["composer"]> {
  return {
    ...chatComposer(labels),
    attach: {
      sources: ["camera", "photos", "files"],
      ...TEXT_ATTACHMENT_LIMITS,
      ...IMAGE_LIMITS,
      readFile: (file, ctx) => readPdfFile(file, ctx, words.pagesLeftOut),
    },
    labels: {
      ...labels.composer,
      attach: words.attach,
      attachMenu: {
        ...labels.composer.attachMenu,
        sources: { ...labels.composer.attachMenu?.sources, files: words.file },
      },
      attachNotes: { ...labels.composer.attachNotes, wrongType: words.wrongType },
    },
  };
}
