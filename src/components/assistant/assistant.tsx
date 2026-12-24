"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ASSISTANT_EVENT } from "./open-assistant";

// The chat is loaded when it is first opened, so no page carries it before that.
const AssistantPanel = dynamic(() => import("./assistant-panel"), { ssr: false });

/** Mounted once in the layout: it stays while the reader moves between pages, and so does the chat. */
export default function Assistant() {
  const [wanted, setWanted] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => {
      setWanted(true);
      setOpen(true);
    };
    window.addEventListener(ASSISTANT_EVENT, show);
    return () => window.removeEventListener(ASSISTANT_EVENT, show);
  }, []);
  return wanted ? <AssistantPanel open={open} onClose={() => setOpen(false)} /> : null;
}
