"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { TextBox } from "@/components/chat/text-box";
import {
  draftProblems,
  EVIDENCE_MAX,
  readEvidence,
  SUMMARY_MAX,
  type LawDraftPrefill,
} from "@/lib/domain/law-draft";
import { BODY_MAX, TITLE_MAX } from "@/lib/domain/proposal-draft";
import EvidenceList from "./evidence-list";

export interface FormArticle {
  act: string;
  path: string;
  jurisdiction: "CH" | "LI";
  lang: "de" | "fr" | "it";
  text: string;
  held: boolean;
  validFrom: string | null;
  officialUrl: string;
}

const SAVE_CODES = [
  "title",
  "why",
  "change",
  "tooLong",
  "article",
  "no_org",
  "limit_open",
  "limit_hour",
  "signin",
  "failed",
] as const;

export default function DraftForm({
  article,
  prefill,
}: {
  article: FormArticle;
  prefill: LawDraftPrefill;
}) {
  const t = useTranslations("LawDraft");
  const router = useRouter();
  const [title, setTitle] = useState(prefill.title);
  const [summary, setSummary] = useState(prefill.summary);
  const [summaryOpen, setSummaryOpen] = useState(Boolean(prefill.summary));
  const [why, setWhy] = useState(prefill.why);
  const [after, setAfter] = useState(prefill.after || article.text);
  const [evidence, setEvidence] = useState(prefill.evidence);
  const [link, setLink] = useState("");
  const [refused, setRefused] = useState(prefill.refused);
  const [showName, setShowName] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<(typeof SAVE_CODES)[number] | null>(null);

  const [problem] = draftProblems({ title, why, before: article.text, after });

  /** The list with the typed link in it, when it is one. */
  function withLink() {
    const next = readEvidence([...evidence, link]);
    setRefused(next.refused);
    setEvidence(next.evidence);
    if (!next.refused) setLink("");
    return next.evidence;
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/law/drafts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          act: article.act,
          art: article.path,
          jurisdiction: article.jurisdiction,
          lang: article.lang,
          title,
          summary,
          why,
          after,
          evidence: withLink(),
          showName,
          source: prefill.source,
          sourceUrl: prefill.sourceUrl,
        }),
      });
      const body = (await res.json()) as { id?: string; code?: string };
      if (body.id) return router.push(`/propose/law/${body.id}`);
      setError(SAVE_CODES.find((c) => c === body.code) ?? "failed");
    } catch {
      setError("failed");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-8">
      <TextBox
        id="ld-title"
        label={t("titleLabel")}
        multiline={false}
        maxLength={TITLE_MAX}
        value={title}
        onValueChange={setTitle}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0">
          <h2 className="kicker">{t("inForce")}</h2>
          {article.validFrom && (
            <p className="mt-1 text-xs text-fg-tertiary">
              {t("inForceSince", { date: article.validFrom })}
            </p>
          )}
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-fg-secondary">
            {article.held ? article.text : t("notHeld")}
          </p>
          <a
            href={article.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-accent underline"
          >
            {t("official")}
          </a>
        </section>
        <section className="min-w-0">
          <h2 className="kicker">{t("yourWording")}</h2>
          <div className="mt-2">
            <TextBox
              id="ld-after"
              ariaLabel={t("yourWording")}
              rows={10}
              maxLength={BODY_MAX}
              value={after}
              onValueChange={setAfter}
            />
          </div>
        </section>
      </div>

      <TextBox
        id="ld-why"
        label={t("why")}
        rows={6}
        maxLength={BODY_MAX}
        value={why}
        onValueChange={setWhy}
      />

      <section className="space-y-3">
        <h2 className="kicker">{t("evidence")}</h2>
        <EvidenceList
          evidence={evidence}
          onRemove={(url) => setEvidence((all) => all.filter((u) => u !== url))}
        />
        {refused > 0 && (
          <p role="status" className="text-sm text-fg-primary">
            {t("linkRefused", { count: refused })}
          </p>
        )}
        {evidence.length < EVIDENCE_MAX && (
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1 basis-64">
              <TextBox
                id="ld-link"
                label={t("addLink")}
                multiline={false}
                value={link}
                onValueChange={setLink}
              />
            </div>
            <button type="button" className="btn-secondary" onClick={withLink}>
              {t("addLinkButton")}
            </button>
          </div>
        )}
      </section>

      {summaryOpen ? (
        <TextBox
          id="ld-summary"
          label={t("summary")}
          rows={3}
          maxLength={SUMMARY_MAX}
          value={summary}
          onValueChange={setSummary}
        />
      ) : (
        <button
          type="button"
          onClick={() => setSummaryOpen(true)}
          className="min-h-11 text-sm text-fg-secondary underline"
        >
          {t("addSummary")}
        </button>
      )}

      <div className="space-y-3 border-t border-default pt-6">
        <label className="flex min-h-11 items-center gap-3 text-sm text-fg-primary">
          <input
            type="checkbox"
            checked={showName}
            onChange={(e) => setShowName(e.target.checked)}
            className="size-5"
          />
          {t("showName")}
        </label>
        {error && (
          <p role="alert" className="text-sm text-fg-primary">
            {t(`problems.${error}`)}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={busy || Boolean(problem)}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {busy ? t("saving") : t("save")}
        </button>
        {problem && <p className="text-sm text-fg-secondary">{t(`problems.${problem}`)}</p>}
        <p className="text-sm text-fg-tertiary">{t("privacy")}</p>
      </div>
    </div>
  );
}
