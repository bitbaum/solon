"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { UseAiForm } from "@bitbaum/ai-kit/react";
import { Composer } from "@bitbaum/chatkit/react";
import { useChatLabels } from "@/components/chat/use-chat-labels";

export const FORMS_ENDPOINT = "/api/government/forms";

/**
 * A form filled by saying what one wants, typed or spoken, in any language;
 * once it is filled, the same box changes it ("shorter", "add that I am
 * ill"). The form assistant and the box are the shared packages; this is
 * only their meeting point here.
 */
export default function SayIt({
  form,
  filled,
  placeholder,
  change,
  undoable = true,
}: {
  form: UseAiForm;
  /** Whether there is something to change already. */
  filled: boolean;
  placeholder: string;
  /** What the box says once there is something to change; the letter's words where absent. */
  change?: string;
  /** False where what was filled in is shown, and changed, by a tap beside the box. */
  undoable?: boolean;
}) {
  const t = useTranslations("Government.say");
  const labels = useChatLabels();
  const [state, setState] = useState<"start" | "done" | "failed">("start");
  async function send(words: string) {
    const said = words.trim();
    if (!said || form.busy) return;
    const result = await (filled ? form.refine(said) : form.fill(said));
    setState(result.ok ? "done" : "failed");
  }
  return (
    <div className="space-y-2" data-say-it>
      <Composer
        ariaLabel={t("label")}
        placeholder={filled ? (change ?? t("change")) : placeholder}
        voice={{ transcribeUrl: "/api/transcribe" }}
        labels={labels.composer}
        onSend={(text) => {
          void send(text);
        }}
      />
      <p className="text-xs text-fg-tertiary">{t("privacy")}</p>
      <div className="flex flex-wrap items-center gap-x-5" role="status">
        <p className="text-sm text-fg-primary">
          {form.busy ? t("writing") : state === "start" ? null : t(state)}
        </p>
        {undoable && form.canUndo && !form.busy && (
          <button
            type="button"
            onClick={form.undo}
            className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
          >
            {t("undo")}
          </button>
        )}
      </div>
    </div>
  );
}
