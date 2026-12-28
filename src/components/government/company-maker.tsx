// experience-exempt: the box above the fields takes speech; the founders' names stay on the device
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import {
  capitalOf,
  firm,
  LEAST_CAPITAL,
  missing,
  papersOf,
  soleMissing,
  soleRegistration,
  type CompanyInput,
  type Founder,
  type NamedPaper,
  type SoleInput,
} from "@/lib/government/company";
import type { CompanyNames } from "@/lib/government/company-names";
import { COMPANY_FORM } from "@/lib/government/forms";
import { download } from "./download";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

const MOST_FOUNDERS = 10;
const LABEL = "flex flex-col gap-1 text-sm text-fg-secondary";
const NOBODY: Founder = {
  name: "",
  origin: "",
  home: "",
  born: "",
  pays: "",
  runs: true,
  resident: true,
};

function Field({
  label,
  hint,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date" | "number";
}) {
  return (
    <label className={LABEL}>
      {label}
      <input
        type={type === "date" ? "date" : "text"}
        inputMode={type === "number" ? "numeric" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={160}
        autoComplete="off"
        className="field min-h-11"
      />
      {hint && <span className="text-xs text-fg-tertiary">{hint}</span>}
    </label>
  );
}
function Tick({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm text-fg-primary">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5"
      />
      {label}
    </label>
  );
}

/** Whether the name is free, asked of the federal register without leaving the page. */
function NameCheck({ name }: { name: string }) {
  const t = useTranslations("Government.company");
  const [found, setFound] = useState<
    { for: string; names: CompanyNames } | "busy" | "failed" | null
  >(null);
  const asked = name.trim();
  async function check() {
    setFound("busy");
    try {
      const res = await fetch(`/api/government/company-name?name=${encodeURIComponent(asked)}`);
      setFound(res.ok ? { for: asked, names: (await res.json()) as CompanyNames } : "failed");
    } catch {
      setFound("failed");
    }
  }
  const names = found && typeof found === "object" && found.for === asked ? found.names : null;
  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn-secondary min-h-11"
        onClick={() => void check()}
        disabled={asked.length < 2 || found === "busy"}
      >
        {t(found === "busy" ? "checking" : "check")}
      </button>
      <div role="status" className="space-y-1 text-sm text-fg-primary" data-name-check>
        {found === "failed" && <p>{t("checkFailed")}</p>}
        {names && <p>{t(names.taken.length ? "taken" : names.close.length ? "close" : "free")}</p>}
        {names && names.taken.length + names.close.length > 0 && (
          <ul className="list-disc pl-5 text-fg-secondary">
            {[...names.taken, ...names.close].map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/**
 * A company's papers, ready for the notary and the register, or the one a sole
 * business needs. Say what it does, check the name against the register, add
 * who founds it. Names, birthdays and addresses are typed below and never sent.
 */
export default function CompanyMaker({ kind }: { kind: "company" | "sole" }) {
  const t = useTranslations("Government.company");
  const form = useAiForm({
    target: COMPANY_FORM.key,
    fields: COMPANY_FORM.fields,
    endpoint: FORMS_ENDPOINT,
    initialValues: { seat: "Zürich" },
    pageContext: () => (kind === "sole" ? "A sole business (Einzelunternehmen)" : "A GmbH"),
  });
  const [place, setPlace] = useState({ street: "", town: "", careOf: "", bank: "" });
  const [rules, setRules] = useState({ jointly: false, noAudit: true });
  const [founders, setFounders] = useState<Founder[]>([{ ...NOBODY, pays: String(LEAST_CAPITAL) }]);
  const [failed, setFailed] = useState(false);

  const about = { name: form.text("name"), purpose: form.text("purpose"), seat: form.text("seat") };
  const company: CompanyInput = { ...about, ...place, ...rules, founders };
  const { name: owner, origin, home } = founders[0]!;
  const sole: SoleInput = { ...about, ...place, owner, origin, home };
  const gaps = kind === "sole" ? soleMissing(sole) : missing(company);
  const papers = gaps.length ? [] : kind === "sole" ? [soleRegistration(sole)] : papersOf(company);

  const editFounder = (at: number, change: Partial<Founder>) =>
    setFounders((all) => all.map((f, i) => (i === at ? { ...f, ...change } : f)));
  const put = (key: keyof typeof place) => (value: string) =>
    setPlace((before) => ({ ...before, [key]: value }));

  async function make({ paper, file }: NamedPaper) {
    setFailed(false);
    try {
      const { paperPdf } = await import("@/lib/law/amend/letter-pdf");
      download(await paperPdf(paper), file, "application/pdf");
    } catch {
      setFailed(true);
    }
  }

  return (
    <section className="space-y-6" aria-labelledby="do-make" data-company-maker={kind}>
      <div className="space-y-2">
        <h2 id="do-make" className="headline text-2xl text-fg-primary">
          {t(kind === "sole" ? "titleSole" : "title")}
        </h2>
        <p className="text-fg-secondary">{t(kind === "sole" ? "leadSole" : "lead")}</p>
      </div>
      <SayIt
        form={form}
        filled={Boolean(about.name || about.purpose)}
        placeholder={t(kind === "sole" ? "exampleSole" : "example")}
      />
      <div className="space-y-3">
        <Field
          label={t("name")}
          hint={
            kind === "sole"
              ? t("nameHintSole")
              : about.name && t("nameAs", { name: firm(about.name) })
          }
          value={about.name}
          onChange={(v) => form.setValue("name", v)}
        />
        <NameCheck name={about.name} />
      </div>
      <label className={LABEL}>
        {t("purpose")}
        <textarea
          value={about.purpose}
          onChange={(e) => form.setValue("purpose", e.target.value)}
          rows={3}
          maxLength={800}
          className="field"
        />
        <span className="text-xs text-fg-tertiary">{t("purposeHint")}</span>
      </label>
      <fieldset className="space-y-3">
        <legend className="font-semibold text-fg-primary">{t("where")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("seat")} value={about.seat} onChange={(v) => form.setValue("seat", v)} />
          <Field label={t("street")} value={place.street} onChange={put("street")} />
          <Field label={t("town")} value={place.town} onChange={put("town")} />
          {kind === "company" && (
            <Field
              label={t("careOf")}
              hint={t("careOfHint")}
              value={place.careOf}
              onChange={put("careOf")}
            />
          )}
        </div>
      </fieldset>
      {(kind === "sole" ? founders.slice(0, 1) : founders).map((f, i) => (
        <fieldset
          key={i}
          className="space-y-3 rounded-surface border border-default bg-surface-base p-5"
        >
          <legend className="px-1 font-semibold text-fg-primary">
            {kind === "sole" ? t("owner") : t("founder", { number: i + 1 })}
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label={t("person")}
              value={f.name}
              onChange={(name) => editFounder(i, { name })}
            />
            <Field
              label={t("origin")}
              hint={t("originHint")}
              value={f.origin}
              onChange={(origin) => editFounder(i, { origin })}
            />
            <Field label={t("home")} value={f.home} onChange={(home) => editFounder(i, { home })} />
            {kind === "company" && (
              <>
                <Field
                  type="date"
                  label={t("born")}
                  hint={t("bornHint")}
                  value={f.born}
                  onChange={(born) => editFounder(i, { born })}
                />
                <Field
                  type="number"
                  label={t("pays")}
                  hint={t("paysHint")}
                  value={f.pays}
                  onChange={(pays) => editFounder(i, { pays })}
                />
              </>
            )}
          </div>
          {kind === "company" && (
            <>
              <Tick label={t("runs")} on={f.runs} onChange={(runs) => editFounder(i, { runs })} />
              <Tick
                label={t("resident")}
                on={f.resident}
                onChange={(resident) => editFounder(i, { resident })}
              />
              {founders.length > 1 && (
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                  onClick={() => setFounders((all) => all.filter((_, at) => at !== i))}
                >
                  {t("remove")}
                </button>
              )}
            </>
          )}
        </fieldset>
      ))}
      {kind === "company" && (
        <div className="space-y-3">
          {founders.length < MOST_FOUNDERS && (
            <button
              type="button"
              className="btn-secondary min-h-11"
              onClick={() => setFounders((all) => [...all, NOBODY])}
            >
              {t("add")}
            </button>
          )}
          <p className="text-sm text-fg-secondary">
            {t("capital", { sum: capitalOf(company), least: LEAST_CAPITAL })}
          </p>
          <Tick
            label={t("jointly")}
            on={rules.jointly}
            onChange={(jointly) => setRules((r) => ({ ...r, jointly }))}
          />
          <Tick
            label={t("noAudit")}
            on={rules.noAudit}
            onChange={(noAudit) => setRules((r) => ({ ...r, noAudit }))}
          />
          <Field label={t("bank")} hint={t("bankHint")} value={place.bank} onChange={put("bank")} />
        </div>
      )}
      <div className="space-y-3" role="status">
        {gaps.length > 0 ? (
          <>
            <p className="font-semibold text-fg-primary">{t("missing")}</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-fg-secondary">
              {gaps.map((gap) => (
                <li key={gap}>{t(`gap.${gap}`)}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="font-semibold text-fg-primary">{t("ready")}</p>
        )}
        {failed && <p className="text-fg-primary">{t("failed")}</p>}
      </div>
      {papers.length > 0 && (
        <ol className="space-y-3">
          {papers.map((made) => (
            <li
              key={made.key}
              className="space-y-2 rounded-surface border border-default bg-surface-base p-5"
            >
              <p className="text-fg-secondary">{t(`paper.${made.key}.use`)}</p>
              <button
                type="button"
                onClick={() => void make(made)}
                className="btn-primary min-h-11"
              >
                {t(`paper.${made.key}.get`)}
              </button>
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs text-fg-tertiary">{t(kind === "sole" ? "noteSole" : "note")}</p>
    </section>
  );
}
