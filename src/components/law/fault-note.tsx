import { getTranslations } from "next-intl/server";
import { faultSource } from "@/lib/config/law/fault-sources";
import type { LawFault } from "@/lib/law/faults";

/** One error in a law: what is wrong, the finder's own words, and who found it. The same wherever it is shown. */
export default async function FaultNote({ fault }: { fault: LawFault }) {
  const t = await getTranslations("LawErrors");
  const source = faultSource(fault.source);
  return (
    <div className="space-y-1 text-sm">
      <p className="text-fg-primary">
        {fault.words
          ? t("withWords", { kind: t(`kinds.${fault.kind}`), words: fault.words })
          : t(`kinds.${fault.kind}`)}
      </p>
      {fault.note && (
        <p className="break-words text-fg-secondary" lang="en">
          {fault.note}
        </p>
      )}
      {source && (
        <p className="text-fg-tertiary">
          <a href={source.url} className="underline" rel="noopener">
            {t("foundBy", { name: source.name })}
          </a>
        </p>
      )}
    </div>
  );
}
