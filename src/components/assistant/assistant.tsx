"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ChatCorner } from "@bitbaum/chatkit/react";
import { brand } from "@/lib/brand/brand";
import {
  ASSISTANT_EVENT,
  hasRoomBeside,
  type AssistantAsked,
  type AssistantSignal,
} from "./open-assistant";

// The chat is loaded when it is first opened, so no page carries it before that.
const AssistantChat = dynamic(() => import("./assistant-chat"), { ssr: false });

/**
 * The assistant in the bottom right corner of every page, web and phone alike
 * (chatkit's ChatCorner). Mounted once in the layout, so the chat goes on while
 * the reader moves between pages.
 */
export default function Assistant() {
  const t = useTranslations("Assistant");
  const [open, setOpen] = useState(false);
  const [onPage, setOnPage] = useState(false);
  const [asked, setAsked] = useState<(AssistantAsked & { id: number }) | null>(null);
  useEffect(() => {
    const hear = (event: Event) => {
      const said = (event as CustomEvent<AssistantSignal>).detail;
      if (typeof said === "object") {
        setAsked((before) => ({ ...said, id: (before?.id ?? 0) + 1 }));
        setOpen(true);
        return;
      }
      if (said === "open") setOpen(true);
      else setOnPage(said === "on-page");
      if (said === "on-page") setOpen(false);
    };
    window.addEventListener(ASSISTANT_EVENT, hear);
    return () => window.removeEventListener(ASSISTANT_EVENT, hear);
  }, []);
  // Gone while a page shows the chat itself, and new after it: it then opens what was said there.
  if (onPage) return null;
  return (
    <ChatCorner
      open={open}
      onOpenChange={setOpen}
      label={t("open", { brand: brand.name })}
      closeLabel={t("close")}
    >
      <AssistantChat
        // What a page asked is a new question.
        key={asked?.id ?? 0}
        first={asked?.first}
        about={asked?.about}
        onFollow={() => {
          if (!hasRoomBeside()) setOpen(false);
        }}
      />
    </ChatCorner>
  );
}
