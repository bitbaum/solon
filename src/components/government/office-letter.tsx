// experience-exempt: name, address and the matter itself stay on the device; dictation would send them to /api/transcribe
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { mailtoFor, officeLetter } from "@/lib/government/letter";
import { readFile, saveWriter, today, useFileText } from "@/lib/government/my-file";
import { letterText, type LetterWriter } from "@/lib/law/amend/letter";

/**
 * Write to this office: the letter as a PDF to sign and send, the text to
 * paste into the office's own form, or an ordinary email where it has one.
 * Everything typed stays on the device; nothing is sent to this site. Name and
 * address start as the reader's own file has them, and go there only if asked.
 */
const NOBODY: LetterWriter = { name: "", street: "", town: "", email: "" };

export default function OfficeLetter({
  recipient,
  email,
  about = "",
  message = "",
}: {
  recipient: string[];
  email: string | null;
  /** The subject and message to start from. */
  about?: string;
  message?: string;
}) {
  const t = useTranslations("Government.write");
  const file = useFileText();
  const saved = useMemo(() => readFile(file).writer, [file]);
  const [typed, setTyped] = useState<Partial<LetterWriter>>({});
  const writer = useMemo(() => ({ ...(saved ?? NOBODY), ...typed }), [saved, typed]);
  const [subject, setSubject] = useState(about);
  const [text, setText] = useState(message);
  const [said, setSaid] = useState<"copied" | "failed" | null>(null);
  const letter = useMemo(
    () => officeLetter({ recipient, writer, subject, text, day: today() }),
    [recipient, writer, subject, text],
  );
  const ready = Boolean(subject.trim() && text.trim());
  const complete =
    ready && Boolean(writer.name.trim() && writer.street.trim() && writer.town.trim());

  async function download() {
    setSaid(null);
    try {
      const { letterPdf } = await import("@/lib/law/amend/letter-pdf");
      const bytes = await letterPdf(letter, { title: letter.subject });
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = letter.fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setSaid("failed");
    }
  }
  const copy = () =>
    navigator.clipboard.writeText(letterText(letter)).then(
      () => setSaid("copied"),
      () => setSaid("failed"),
    );
  const field = (key: keyof LetterWriter, autoComplete: string) => (
    <label className="flex flex-col gap-1 text-sm text-fg-secondary">
      {t(key)}
      <input
        type={key === "email" ? "email" : "text"}
        value={writer[key] ?? ""}
        onChange={(e) => {
          const next = { ...writer, [key]: e.target.value };
          setTyped(next);
          if (saved) saveWriter(next);
        }}
        autoComplete={autoComplete}
        maxLength={200}
        className="field min-h-11"
      />
    </label>
  );

  return (
    <div className="space-y-4" data-office-letter>
      <p className="text-sm text-fg-secondary">{t("lead")}</p>
      <label className="flex flex-col gap-1 text-sm text-fg-secondary">
        {t("subject")}
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={200}
          className="field min-h-11"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-fg-secondary">
        {t("text")}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          maxLength={10_000}
          className="field"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {field("name", "name")}
        {field("street", "street-address")}
        {field("town", "address-level2")}
        {field("email", "email")}
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm text-fg-secondary">
        <input
          type="checkbox"
          checked={saved !== null}
          onChange={(e) => {
            // What is on the form stays on it either way.
            setTyped(writer);
            saveWriter(e.target.checked ? writer : null);
          }}
          className="size-5"
        />
        {t("remember")}
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={download}
          disabled={!complete}
          className="btn-primary min-h-11"
        >
          {t("download")}
        </button>
        <button type="button" onClick={copy} disabled={!ready} className="btn-secondary min-h-11">
          {t("copy")}
        </button>
        {email && ready && (
          <a href={mailtoFor(email, subject, letter)} className="btn-secondary min-h-11">
            {t("mail")}
          </a>
        )}
      </div>
      <p role="status" className="text-sm text-fg-primary">
        {said && t(said)}
      </p>
      <p className="text-xs text-fg-tertiary">{t("formal")}</p>
    </div>
  );
}
