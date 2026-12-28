// experience-exempt: the box above the fields takes speech; the founders' names stay on the device
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import {
  capitalOf,
  firmAs,
  LEAST,
  missing,
  paidIn,
  papersOf,
  partnersMissing,
  partnersPapers,
  reportsHere,
  SHARE,
  soleMissing,
  soleRegistration,
  type CompanyInput,
  type Founder,
  type NamedPaper,
} from "@/lib/government/company";
import {
  clearDraft,
  MOST_FOUNDERS,
  NO_DRAFT,
  NO_FOUNDER,
  readDraft,
  saveDraft,
  useDraftText,
  type CompanyDraft,
} from "@/lib/government/company-draft";
import type { CompanyNames } from "@/lib/government/company-names";
import type { PaperKind } from "@/lib/config/services/life-event";
import { COMPANY_FORM } from "@/lib/government/forms";
import { readFile, useFileText } from "@/lib/government/my-file";
import { download } from "./download";
import OneAtATime, { Pick } from "./one-at-a-time";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

const LABEL = "flex flex-col gap-1 text-sm text-fg-secondary";
const ACTION = "inline-flex min-h-11 items-center text-sm underline underline-offset-4";
const SCREENS = ["idea", "name", "where", "people", "rules", "papers"] as const;
type Screen = (typeof SCREENS)[number];
/** Where each thing that is missing is asked. */
const ASKED_ON: Readonly<Record<string, Screen>> = {
  name: "name",
  surname: "name",
  purpose: "idea",
  address: "where",
  two: "rules",
  from: "rules",
};
const IN_WORDS: Readonly<Record<PaperKind, string>> = {
  sole: "A sole business (Einzelunternehmen)",
  partners: "A partnership of several people (Kollektivgesellschaft)",
  company: "A GmbH",
  ag: "An AG",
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

/** One founder: a person, or a company that owns a part. */
function FounderFields({
  kind,
  founder: f,
  title,
  onEdit,
  onRemove,
}: {
  kind: PaperKind;
  founder: Founder;
  title: string;
  onEdit: (change: Partial<Founder>) => void;
  onRemove?: () => void;
}) {
  const t = useTranslations("Government.company");
  const capital = kind === "company" || kind === "ag";
  const firm = capital && Boolean(f.firm);
  return (
    <fieldset className="space-y-3 rounded-surface border border-default bg-surface-base p-5">
      <legend className="px-1 font-semibold text-fg-primary">{title}</legend>
      {capital && (
        <Tick label={t("isFirm")} on={firm} onChange={(is) => onEdit({ firm: is, runs: !is })} />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label={t(firm ? "firmName" : "person")}
          value={f.name}
          onChange={(name) => onEdit({ name })}
        />
        <Field
          label={t(firm ? "uid" : "origin")}
          hint={t(firm ? "uidHint" : "originHint")}
          value={f.origin}
          onChange={(origin) => onEdit({ origin })}
        />
        <Field
          label={t(firm ? "firmHome" : "home")}
          hint={firm ? undefined : t("homeHint")}
          value={f.home}
          onChange={(home) => onEdit({ home })}
        />
        {capital && !firm && (
          <Field
            type="date"
            label={t("born")}
            hint={t("bornHint")}
            value={f.born}
            onChange={(born) => onEdit({ born })}
          />
        )}
        {kind !== "sole" && (
          <Field
            type="number"
            label={t(capital ? "pays" : "brings")}
            hint={t(capital ? "paysHint" : "bringsHint")}
            value={f.pays}
            onChange={(pays) => onEdit({ pays })}
          />
        )}
      </div>
      {capital && !firm && (
        <>
          <Tick
            label={t(kind === "ag" ? "runsAg" : "runs")}
            on={f.runs}
            onChange={(runs) => onEdit({ runs })}
          />
          {f.runs && (
            <Tick
              label={t("resident")}
              on={f.resident}
              onChange={(resident) => onEdit({ resident })}
            />
          )}
        </>
      )}
      {onRemove && (
        <button type="button" className={ACTION} onClick={onRemove}>
          {t("remove")}
        </button>
      )}
    </fieldset>
  );
}

/** The papers of a founding, one short screen after another; they are ready on the last. */
function Maker({ kind, start }: { kind: PaperKind; start: CompanyDraft }) {
  const t = useTranslations("Government.company");
  const plan = useTranslations("Government.plan");
  const sole = kind === "sole";
  const capital = kind === "company" || kind === "ag" ? kind : null;
  const form = useAiForm({
    target: COMPANY_FORM.key,
    fields: COMPANY_FORM.fields,
    endpoint: FORMS_ENDPOINT,
    initialValues: { name: start.name, purpose: start.purpose, seat: start.seat },
    pageContext: () => IN_WORDS[kind],
  });
  const [typed, setTyped] = useState(start);
  const [screen, setScreen] = useState<Screen>("idea");
  const [elsewhere, setElsewhere] = useState(Boolean(start.careOf));
  const [failed, setFailed] = useState(false);

  const draft: CompanyDraft = {
    ...typed,
    name: form.text("name"),
    purpose: form.text("purpose"),
    seat: form.text("seat"),
  };
  const text = JSON.stringify(draft);
  const first = JSON.stringify(start);
  useEffect(() => {
    if (text !== first) saveDraft(JSON.parse(text) as CompanyDraft);
  }, [text, first]);

  const { founders } = draft;
  const company: CompanyInput = { ...draft, kind: capital ?? "company" };
  const owner = founders[0]!;
  const alone = { ...draft, owner: owner.name, origin: owner.origin, home: owner.home };
  const gaps = sole ? soleMissing(alone) : capital ? missing(company) : partnersMissing(draft);
  const papers = gaps.length
    ? []
    : sole
      ? [soleRegistration(alone)]
      : capital
        ? papersOf(company)
        : partnersPapers(draft);
  const screens = SCREENS.filter((s) => !(sole && s === "rules"));
  const place = screens.indexOf(screen);

  const put = (change: Partial<CompanyDraft>) => setTyped((before) => ({ ...before, ...change }));
  const editFounder = (at: number, change: Partial<Founder>) =>
    setTyped((before) => ({
      ...before,
      founders: before.founders.map((f, i) => (i === at ? { ...f, ...change } : f)),
    }));
  /** The least the law asks for, split alike and rounded up to a whole share. */
  const splitAlike = () => {
    const each = Math.ceil(LEAST[capital!].capital / founders.length / SHARE) * SHARE;
    put({ founders: founders.map((f) => ({ ...f, pays: String(each) })) });
  };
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
    <div className="space-y-6" data-company-maker={kind}>
      <OneAtATime
        id={screen}
        at={place + 1}
        of={screens.length}
        title={t(`screen.${screen}.${sole ? "sole" : "title"}`)}
        onBack={place > 0 ? () => setScreen(screens[place - 1]!) : undefined}
      >
        {screen === "idea" && (
          <>
            <SayIt
              form={form}
              filled={Boolean(draft.name || draft.purpose)}
              placeholder={t(sole ? "exampleSole" : "example")}
            />
            <label className={LABEL}>
              {t("purpose")}
              <textarea
                value={draft.purpose}
                onChange={(e) => form.setValue("purpose", e.target.value)}
                rows={3}
                maxLength={800}
                className="field"
              />
              <span className="text-xs text-fg-tertiary">
                {t(capital ? "purposeHint" : "purposeHintFree")}
              </span>
            </label>
          </>
        )}
        {screen === "name" && (
          <div className="space-y-3">
            <Field
              label={t("name")}
              hint={
                sole
                  ? t("nameHintSole")
                  : draft.name && t("nameAs", { name: firmAs(draft.name, capital ?? "partners") })
              }
              value={draft.name}
              onChange={(v) => form.setValue("name", v)}
            />
            <NameCheck name={draft.name} />
          </div>
        )}
        {screen === "where" && (
          <div className="space-y-3">
            <Field
              label={t("street")}
              value={draft.street}
              onChange={(street) => put({ street })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("town")} value={draft.town} onChange={(town) => put({ town })} />
              <Field
                label={t("seat")}
                value={draft.seat}
                onChange={(v) => form.setValue("seat", v)}
              />
            </div>
            {!sole && (
              <Tick
                label={t("elsewhere")}
                on={elsewhere}
                onChange={(on) => {
                  setElsewhere(on);
                  if (!on) put({ careOf: "" });
                }}
              />
            )}
            {!sole && elsewhere && (
              <Field
                label={t("careOf")}
                value={draft.careOf}
                onChange={(careOf) => put({ careOf })}
              />
            )}
          </div>
        )}
        {screen === "people" && (
          <div className="space-y-4">
            {(sole ? founders.slice(0, 1) : founders).map((f, i) => (
              <FounderFields
                key={i}
                kind={kind}
                founder={f}
                title={sole ? t("owner") : t("founder", { number: i + 1 })}
                onEdit={(change) => editFounder(i, change)}
                onRemove={
                  !sole && founders.length > 1
                    ? () => put({ founders: founders.filter((_, at) => at !== i) })
                    : undefined
                }
              />
            ))}
            {!sole && founders.length < MOST_FOUNDERS && (
              <button
                type="button"
                className="btn-secondary min-h-11"
                onClick={() => put({ founders: [...founders, NO_FOUNDER] })}
              >
                {t("add")}
              </button>
            )}
            {capital && (
              <div className="space-y-1">
                <p className="text-sm text-fg-secondary">
                  {t("capital", { sum: capitalOf(company), least: LEAST[capital].capital })}
                </p>
                <button type="button" className={ACTION} onClick={splitAlike}>
                  {t("alike")}
                </button>
              </div>
            )}
          </div>
        )}
        {screen === "rules" && (
          <div className="space-y-5">
            {kind === "partners" && (
              <Field
                type="date"
                label={t("from")}
                value={draft.from}
                onChange={(from) => put({ from })}
              />
            )}
            <div className="space-y-3">
              <Pick
                label={t("signAlone")}
                gist={t("signAloneWhy")}
                on={!draft.jointly}
                onPick={() => put({ jointly: false })}
              />
              <Pick
                label={t("jointly")}
                gist={t("jointlyWhy")}
                on={draft.jointly}
                onPick={() => put({ jointly: true })}
              />
            </div>
            {kind === "ag" && (
              <div>
                <Tick label={t("half")} on={draft.half} onChange={(half) => put({ half })} />
                <p className="text-sm text-fg-secondary">
                  {t("paidNow", { sum: paidIn(company) })}
                </p>
              </div>
            )}
            {capital && (
              <>
                <Tick
                  label={t("noAudit")}
                  on={draft.noAudit}
                  onChange={(noAudit) => put({ noAudit })}
                />
                <Field
                  label={t("bank")}
                  hint={t("bankHint")}
                  value={draft.bank}
                  onChange={(bank) => put({ bank })}
                />
              </>
            )}
          </div>
        )}
        {screen === "papers" && (
          <div className="space-y-5">
            <div className="space-y-2" role="status">
              <p className="font-semibold text-fg-primary">
                {t(gaps.length ? "missing" : "ready")}
              </p>
              {gaps.length > 0 && (
                <ul className="space-y-1">
                  {gaps.map((gap) => (
                    <li key={gap}>
                      <button
                        type="button"
                        className={`${ACTION} text-left`}
                        onClick={() => setScreen(ASKED_ON[gap] ?? "people")}
                      >
                        {t(`gap.${gap}`, { least: capital ? LEAST[capital].capital : 0 })}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {failed && <p className="text-fg-primary">{t("failed")}</p>}
            </div>
            {papers.length > 0 && (
              <ol className="space-y-3">
                {papers.map((made) => (
                  <li key={made.key}>
                    <button
                      type="button"
                      onClick={() => void make(made)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-surface border border-default bg-surface-base px-4 py-3 text-left transition-colors hover:bg-surface-raised"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-fg-primary">
                          {t(`paper.${made.key}.get`)}
                        </span>
                        <span className="block text-sm text-fg-secondary">
                          {t(`paper.${made.key}.use`)}
                        </span>
                      </span>
                      <span aria-hidden className="text-fg-tertiary">
                        ↓
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {papers.length > 0 && capital && !reportsHere(company) && (
              <p className="text-sm text-fg-primary">{t("behind")}</p>
            )}
            <p className="text-sm text-fg-secondary">
              {t(sole ? "noteSole" : capital ? "note" : "notePartners")}
            </p>
          </div>
        )}
        {screen !== "papers" && (
          <button
            type="button"
            className="btn-primary min-h-11"
            onClick={() => setScreen(screens[place + 1]!)}
          >
            {plan("go")}
          </button>
        )}
      </OneAtATime>
      <p className="text-xs text-fg-tertiary">{t("kept")}</p>
      {text !== JSON.stringify(NO_DRAFT) && (
        <button type="button" className={ACTION} onClick={clearDraft}>
          {t("clear")}
        </button>
      )}
    </div>
  );
}

/**
 * A company's papers, ready for the notary and the register, a partnership's
 * agreement, or the registration of a sole business. Who owns it is taken over
 * from the plan. Names, birthdays and addresses are kept in the browser and
 * never sent.
 */
export default function CompanyMaker({ kind, plan }: { kind: PaperKind; plan?: string }) {
  const saved = useDraftText();
  const fileText = useFileText();
  // A cleared draft starts the screens anew; typing must not.
  const [round, setRound] = useState(0);
  const [had, setHad] = useState(false);
  if (Boolean(saved) !== had) {
    setHad(Boolean(saved));
    if (had) setRound(round + 1);
  }
  if (saved === undefined || fileText === undefined) return <div className="min-h-96" />;
  const owners = readFile(fileText).plans.find((p) => p.key === plan)?.answers.alone?.[0];
  const several = kind === "partners" || (kind !== "sole" && owners === "us");
  const start = readDraft(saved) ?? {
    ...NO_DRAFT,
    founders: several
      ? [NO_FOUNDER, NO_FOUNDER]
      : kind !== "sole" && owners === "firm"
        ? [{ ...NO_FOUNDER, firm: true, runs: false }]
        : [NO_FOUNDER],
  };
  return <Maker key={round} kind={kind} start={start} />;
}
