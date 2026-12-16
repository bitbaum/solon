import { useTranslations } from "next-intl";
import type { LawContent } from "@/lib/domain/law-draft";
import EvidenceList from "./evidence-list";

/** A law change, read only: the text then and the wording proposed, why, and the evidence. */
export default function LawChange({
  content,
  why,
  officialUrl,
}: {
  content: LawContent;
  why: string;
  officialUrl: string | null;
}) {
  const t = useTranslations("LawDraft");
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0">
          <h2 className="kicker">{t("before")}</h2>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-fg-secondary">
            {content.before || t("notHeld")}
          </p>
          {officialUrl && (
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-accent underline"
            >
              {t("official")}
            </a>
          )}
        </section>
        <section className="min-w-0">
          <h2 className="kicker">{t("proposed")}</h2>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-fg-primary">
            {content.after}
          </p>
        </section>
      </div>
      <section>
        <h2 className="kicker">{t("why")}</h2>
        {content.summary && (
          <p className="mt-2 text-sm font-medium text-fg-primary">{content.summary}</p>
        )}
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-primary">
          {why}
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="kicker">{t("evidence")}</h2>
        <EvidenceList evidence={content.evidence} />
      </section>
    </div>
  );
}
