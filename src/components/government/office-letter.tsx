// experience-exempt: the box above the fields takes speech; name and address stay on the device
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import Disclosure from "@/components/ui/disclosure";
import { LETTER_FORM } from "@/lib/government/forms";
import { mailtoFor, officeLetter } from "@/lib/government/letter";
import { readFile, saveWriter, today, useFileText } from "@/lib/government/my-file";
import { letterText, type LetterWriter } from "@/lib/law/amend/letter";
import { download } from "./download";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

/**
 * Write to this office: say what it is about in any language and get the
 * letter in German, or write it oneself; then a PDF to sign and send, the text
 * to paste into the office's own form, or an ordinary email where it has one.
 * What is said goes to a model to be written up. Name and address never do:
 * they start as the reader's own file has them, and go there only if asked.
 */
const NOBODY: LetterWriter = { name: "", street: "", town: "", email: "" };

export default function OfficeLetter({
  recipient,
  email,
  about = "",
  message = "",
  ready = false,
}: {
  /** Empty where only the reader knows it, such as their landlord: then they type it. */
  recipient: readonly string[];
  email: string | null;
  /** The subject and message to start from. */
  about?: string;
  message?: string;
  /** The message is whole and holds the reader's addresses, so no model is asked to change it. */
  ready?: boolean;
}) {
  const t = useTranslations("Government.write");
  const file = useFileText();
  const saved = useMemo(() => readFile(file).writer, [file]);
  const [typed, setTyped] = useState<Partial<LetterWriter>>({});
  const writer = useMemo(() => ({ ...(saved ?? NOBODY), ...typed }), [saved, typed]);
  const form = useAiForm({
    target: LETTER_FORM.key,
    fields: LETTER_FORM.fields,
    endpoint: FORMS_ENDPOINT,
    initialValues: { subject: about, text: message },
    pageContext: () => [recipient[0], about].filter(Boolean).join(": "),
  });
  const subject = form.text("subject");
  const text = form.text("text");
  const [byHand, setByHand] = useState(false);
  const [to, setTo] = useState("");
  const addressee = useMemo(
    () => (recipient.length > 0 ? recipient : to.split("\n").filter((l) => l.trim())),
    [recipient, to],
  );
  const open = byHand || Boolean(text);
  const [said, setSaid] = useState<"copied" | "failed" | null>(null);
  const letter = useMemo(
    () => officeLetter({ recipient: addressee, writer, subject, text, day: today() }),
    [addressee, writer, subject, text],
  );
  const written = Boolean(subject.trim() && text.trim());
  const complete =
    written &&
    addressee.length > 0 &&
    Boolean(writer.name.trim() && writer.street.trim() && writer.town.trim());

  async function toPdf() {
    setSaid(null);
    try {
      const { letterPdf } = await import("@/lib/law/amend/letter-pdf");
      const bytes = await letterPdf(letter, { title: letter.subject });
      download(bytes, letter.fileName, "application/pdf");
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

  const words = (
    <>
      <label className="flex flex-col gap-1 text-sm text-fg-secondary">
        {t("subject")}
        <input
          value={subject}
          onChange={(e) => form.setValue("subject", e.target.value)}
          maxLength={200}
          className="field min-h-11"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-fg-secondary">
        {t("text")}
        <textarea
          value={text}
          onChange={(e) => form.setValue("text", e.target.value)}
          rows={10}
          maxLength={10_000}
          className="field"
        />
      </label>
    </>
  );
  return (
    <div className="space-y-4" data-office-letter>
      {!ready && <SayIt form={form} filled={Boolean(text)} placeholder={t("example")} />}
      {!open && (
        <button
          type="button"
          onClick={() => setByHand(true)}
          className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
        >
          {t("byHand")}
        </button>
      )}
      {open && (
        <>
          {recipient.length === 0 && (
            <label className="flex flex-col gap-1 text-sm text-fg-secondary">
              {t("to")}
              <textarea
                value={to}
                onChange={(e) => setTo(e.target.value)}
                rows={3}
                maxLength={400}
                className="field"
              />
            </label>
          )}
          {!ready && words}
          {text.includes("…") && <p className="text-sm text-fg-primary">{t("gaps")}</p>}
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
              onClick={toPdf}
              disabled={!complete}
              className="btn-primary min-h-11"
            >
              {t("download")}
            </button>
            <button
              type="button"
              onClick={copy}
              disabled={!written}
              className="btn-secondary min-h-11"
            >
              {t("copy")}
            </button>
            {email && written && (
              <a href={mailtoFor(email, subject, letter)} className="btn-secondary min-h-11">
                {t("mail")}
              </a>
            )}
          </div>
          <p role="status" className="text-sm text-fg-primary">
            {said && t(said)}
          </p>
          {/* A finished letter is there to be sent; reading and changing it is a choice. */}
          {ready && (
            <Disclosure title={t("read")} hint={subject} open={text.includes("…")}>
              <div className="space-y-4">{words}</div>
            </Disclosure>
          )}
          <p className="text-xs text-fg-tertiary">{t("formal")}</p>
        </>
      )}
    </div>
  );
}
