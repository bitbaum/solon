// experience-exempt: name and address stay on the device; dictation would send them to /api/transcribe
"use client";

import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { whereItStands } from "@/lib/government/letter";
import {
  answerCase,
  forgetFile,
  inOrder,
  officePath,
  readFile,
  reminder,
  removeCase,
  saveWriter,
  stateOf,
  today,
  useFileText,
  type Case,
} from "@/lib/government/my-file";
import type { LetterWriter } from "@/lib/law/amend/letter";
import { download } from "./download";
import OfficeLetter from "./office-letter";
import PlanRows from "./plan-rows";

const FIELDS = [
  ["name", "name"],
  ["street", "street-address"],
  ["town", "address-level2"],
  ["email", "email"],
] as const;

function Details({ saved }: { saved: LetterWriter | null }) {
  const t = useTranslations("Government");
  const [writer, setWriter] = useState<LetterWriter>(
    saved ?? { name: "", street: "", town: "", email: "" },
  );
  const [done, setDone] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        saveWriter(writer);
        setDone(true);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map(([key, autoComplete]) => (
          <label key={key} className="flex flex-col gap-1 text-sm text-fg-secondary">
            {t(`write.${key}`)}
            <input
              type={key === "email" ? "email" : "text"}
              value={writer[key] ?? ""}
              onChange={(e) => {
                setDone(false);
                setWriter((w) => ({ ...w, [key]: e.target.value }));
              }}
              autoComplete={autoComplete}
              maxLength={200}
              className="field min-h-11"
            />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-secondary min-h-11">
          {t("mine.save")}
        </button>
        <p role="status" className="text-sm text-fg-primary">
          {done && t("mine.saved")}
        </p>
      </div>
    </form>
  );
}

function Row({ item, day }: { item: Case; day: string }) {
  const t = useTranslations("Government.mine");
  const format = useFormatter();
  const [asking, setAsking] = useState(false);
  const state = stateOf(item, day);
  const date = (d: string) =>
    format.dateTime(new Date(`${d}T12:00:00Z`), { dateStyle: "long", timeZone: "UTC" });
  const letter = whereItStands(item.subject, item.sentOn);
  const action = "inline-flex min-h-11 items-center underline underline-offset-4";

  function toCalendar() {
    const text = reminder(item, t("calendarTitle", { what: item.title }));
    download(text, `${item.dueOn}.ics`, "text/calendar");
  }

  return (
    <li
      className="space-y-3 rounded-surface border border-default bg-surface-base p-5"
      data-case={state}
    >
      <div>
        <p className="font-semibold text-fg-primary">{item.title}</p>
        <p className="text-sm text-fg-secondary">
          {item.slug ? (
            <Link href={officePath(item.slug)} className={action}>
              {item.office}
            </Link>
          ) : (
            item.office
          )}
        </p>
      </div>
      <p className="text-sm text-fg-primary">
        {t("sentOn", { date: date(item.sentOn) })}{" "}
        <strong>
          {state === "answered"
            ? t("answeredOn", { date: date(item.answeredOn!) })
            : t(state === "late" ? "wasDue" : "due", { date: date(item.dueOn) })}
        </strong>
      </p>
      <div className="flex flex-wrap gap-x-5 text-sm">
        {state !== "answered" && (
          <>
            <button
              type="button"
              className={action}
              onClick={() => setAsking((a) => !a)}
              aria-expanded={asking}
            >
              {t("ask")}
            </button>
            <button type="button" className={action} onClick={toCalendar}>
              {t("calendar")}
            </button>
          </>
        )}
        <button
          type="button"
          className={action}
          onClick={() => answerCase(item.id, item.answeredOn ? undefined : day)}
        >
          {t(item.answeredOn ? "reopen" : "answered")}
        </button>
        <button type="button" className={action} onClick={() => removeCase(item.id)}>
          {t("remove")}
        </button>
      </div>
      {asking && state !== "answered" && (
        <OfficeLetter
          recipient={item.recipient}
          email={item.email ?? null}
          about={letter.subject}
          message={letter.text}
        />
      )}
    </li>
  );
}

/** What the reader has sent and waits for, and the details their letters start with. */
export default function MyGovernment() {
  const t = useTranslations("Government.mine");
  const text = useFileText();
  const file = useMemo(() => readFile(text), [text]);
  // Until the browser is read there is nothing true to say about what is in it.
  if (text === undefined) return <p className="text-sm text-fg-secondary">{t("reading")}</p>;
  const day = today();
  const heading = "headline text-2xl text-fg-primary";
  return (
    <div className="max-w-3xl space-y-10" data-my-government>
      {file.plans.length > 0 && (
        <div className="space-y-3">
          <PlanRows plans={file.plans} />
        </div>
      )}
      <section className="space-y-4" aria-labelledby="mine-cases">
        <h2 id="mine-cases" className={heading}>
          {t("cases")}
        </h2>
        {file.cases.length === 0 ? (
          <p className="text-fg-secondary">{t("none")}</p>
        ) : (
          <ul className="space-y-3">
            {inOrder(file.cases).map((c) => (
              <Row key={c.id} item={c} day={day} />
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-4" aria-labelledby="mine-details">
        <h2 id="mine-details" className={heading}>
          {t("details")}
        </h2>
        <p className="text-sm text-fg-secondary">{t("detailsLead")}</p>
        <Details key={file.writer ? "saved" : "new"} saved={file.writer} />
      </section>
      {(file.writer || file.cases.length > 0 || file.plans.length > 0) && (
        <section className="space-y-2 text-sm text-fg-secondary">
          <p>{t("onDevice")}</p>
          <button type="button" className="btn-secondary min-h-11" onClick={forgetFile}>
            {t("forget")}
          </button>
        </section>
      )}
    </div>
  );
}
