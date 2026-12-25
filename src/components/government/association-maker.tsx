// experience-exempt: the box above the fields takes speech; the founders' names stay on the device
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import { isComplete, minutes, statutes, type AssociationInput } from "@/lib/government/association";
import { ASSOCIATION_FORM } from "@/lib/government/forms";
import { today } from "@/lib/government/my-file";
import { download } from "./download";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

/**
 * An association's statutes and founding minutes, ready to sign: say what it
 * is for, check the name and the purpose, add who founds it. The names are
 * typed below and never sent.
 */
export default function AssociationMaker() {
  const t = useTranslations("Government.association");
  const form = useAiForm({
    target: ASSOCIATION_FORM.key,
    fields: ASSOCIATION_FORM.fields,
    endpoint: FORMS_ENDPOINT,
    initialValues: { seat: "Zürich" },
  });
  const [people, setPeople] = useState({ president: "", secretary: "", day: "" });
  const [failed, setFailed] = useState(false);
  const input: AssociationInput = {
    name: form.text("name"),
    purpose: form.text("purpose"),
    seat: form.text("seat"),
    fee: form.text("fee"),
    ...people,
    day: people.day || today(),
  };
  const filled = Boolean(input.name || input.purpose);
  const label = "flex flex-col gap-1 text-sm text-fg-secondary";

  async function make(which: "statutes" | "minutes") {
    setFailed(false);
    try {
      const { paperPdf } = await import("@/lib/law/amend/letter-pdf");
      const bytes = await paperPdf(which === "statutes" ? statutes(input) : minutes(input));
      download(
        bytes,
        which === "statutes" ? "statuten.pdf" : "gruendungsprotokoll.pdf",
        "application/pdf",
      );
    } catch {
      setFailed(true);
    }
  }
  const said = (key: "name" | "seat" | "fee", max: number) => (
    <label className={label}>
      {t(key)}
      <input
        value={form.text(key)}
        onChange={(e) => form.setValue(key, e.target.value)}
        inputMode={key === "fee" ? "numeric" : undefined}
        maxLength={max}
        className="field min-h-11"
      />
    </label>
  );
  const person = (key: "president" | "secretary") => (
    <label className={label}>
      {t(key)}
      <input
        value={people[key]}
        onChange={(e) => setPeople((p) => ({ ...p, [key]: e.target.value }))}
        maxLength={120}
        className="field min-h-11"
      />
    </label>
  );

  return (
    <section className="space-y-4" aria-labelledby="do-make" data-association-maker>
      <h2 id="do-make" className="headline text-2xl text-fg-primary">
        {t("title")}
      </h2>
      <p className="text-fg-secondary">{t("lead")}</p>
      <SayIt form={form} filled={filled} placeholder={t("example")} />
      {said("name", 120)}
      <label className={label}>
        {t("purpose")}
        <textarea
          value={input.purpose}
          onChange={(e) => form.setValue("purpose", e.target.value)}
          rows={4}
          maxLength={800}
          className="field"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {said("seat", 80)}
        {said("fee", 6)}
        {person("president")}
        {person("secretary")}
        <label className={label}>
          {t("day")}
          <input
            type="date"
            value={people.day}
            onChange={(e) => setPeople((p) => ({ ...p, day: e.target.value }))}
            className="field min-h-11"
          />
          <span className="text-xs text-fg-tertiary">{t("today")}</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void make("statutes")}
          disabled={!isComplete(input)}
          className="btn-primary min-h-11"
        >
          {t("statutes")}
        </button>
        <button
          type="button"
          onClick={() => void make("minutes")}
          disabled={!isComplete(input)}
          className="btn-primary min-h-11"
        >
          {t("minutes")}
        </button>
      </div>
      <p role="status" className="text-sm text-fg-primary">
        {failed ? t("failed") : isComplete(input) ? t("sign") : t("missing")}
      </p>
      <p className="text-xs text-fg-tertiary">{t("note")}</p>
    </section>
  );
}
