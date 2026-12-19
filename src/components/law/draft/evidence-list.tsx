import { useTranslations } from "next-intl";
import { classifyEvidence } from "@/lib/law/draft/evidence";

/** Evidence links, the host always in view; sources Solon knows are marked. */
export default function EvidenceList({
  evidence,
  onRemove,
}: {
  evidence: readonly string[];
  onRemove?: (url: string) => void;
}) {
  const t = useTranslations("LawDraft");
  if (evidence.length === 0) return <p className="text-sm text-fg-tertiary">{t("noEvidence")}</p>;
  return (
    <ul className="divide-y divide-subtle rounded-surface border border-default">
      {evidence.map((url) => {
        const { host, kind } = classifyEvidence(url);
        return (
          <li key={url} className="flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-fg-primary">
                <span className="break-all">{host}</span>
                {kind !== "other" && (
                  <span className="rounded-pill border border-default px-2 py-0.5 text-xs font-normal text-fg-secondary">
                    {t("source", { kind: t(`kinds.${kind}`) })}
                  </span>
                )}
              </p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="block break-all text-xs text-fg-secondary underline"
              >
                {url}
              </a>
            </div>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(url)}
                aria-label={t("removeLink", { host })}
                className="min-h-11 min-w-11 shrink-0 text-fg-secondary hover:text-fg-primary"
              >
                ×
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
