"use client";

import { useTranslations } from "next-intl";
import { TextBox } from "@/components/chat/text-box";

/**
 * Asks which article a link meant, when it cannot be told. A plain GET form:
 * everything else the link carried goes along unchanged.
 */
export default function ArticlePicker({
  action,
  carried,
  act,
  art,
}: {
  action: string;
  carried: [string, string][];
  act: string;
  art: string;
}) {
  const t = useTranslations("LawDraft");
  return (
    <form method="get" action={action} className="max-w-md space-y-5">
      <p className="font-semibold text-fg-primary">{t("pickerIntro")}</p>
      {carried.map(([k, v], i) => (
        <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
      ))}
      <TextBox
        id="pick-act"
        name="act"
        label={t("pickerAct")}
        multiline={false}
        maxLength={120}
        defaultValue={act}
      />
      <TextBox
        id="pick-art"
        name="art"
        label={t("pickerArt")}
        multiline={false}
        maxLength={80}
        defaultValue={art}
      />
      <button type="submit" className="btn-primary w-full sm:w-auto">
        {t("pickerSubmit")}
      </button>
    </form>
  );
}
