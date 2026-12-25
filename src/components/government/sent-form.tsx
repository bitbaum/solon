"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { addCase, addDays, ASK_AFTER_DAYS, today } from "@/lib/government/my-file";

export interface SentOffice {
  name: string;
  slug?: string;
  recipient: string[];
  email?: string;
}

/**
 * "I've sent it": the day it went, the office it went to, and the day to ask
 * if nothing came. Kept on the device, so the reader follows it, not the site.
 */
export default function SentForm({
  title,
  subject,
  offices,
  answerDays,
}: {
  title: string;
  /** The title in German, which the office reads. */
  subject: string;
  offices: readonly SentOffice[];
  /** The office's own term, where it states one. */
  answerDays: number | null;
}) {
  const t = useTranslations("Government.sent");
  const format = useFormatter();
  const [sentOn, setSentOn] = useState("");
  const [which, setWhich] = useState(0);
  const [due, setDue] = useState<string | null>(null);
  const day = sentOn || today();
  if (due)
    return (
      <p role="status" className="text-fg-primary" data-sent>
        {t("kept", {
          date: format.dateTime(new Date(`${due}T12:00:00Z`), {
            dateStyle: "long",
            timeZone: "UTC",
          }),
        })}{" "}
        <Link
          href="/government/zurich/mine"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          {t("open")}
        </Link>
      </p>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const office = offices[which];
        if (!office) return;
        const dueOn = addDays(day, answerDays ?? ASK_AFTER_DAYS);
        addCase({
          title,
          subject,
          office: office.name,
          slug: office.slug,
          recipient: office.recipient,
          email: office.email,
          sentOn: day,
          dueOn,
        });
        setDue(dueOn);
      }}
    >
      <p className="text-sm text-fg-secondary">
        {answerDays ? t("term", { days: answerDays }) : t("noTerm", { days: ASK_AFTER_DAYS })}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-fg-secondary">
          {t("day")}
          <input
            type="date"
            value={sentOn}
            max={today()}
            onChange={(e) => setSentOn(e.target.value)}
            className="field min-h-11"
          />
          <span className="text-xs text-fg-tertiary">{t("today")}</span>
        </label>
        {offices.length > 1 && (
          <label className="flex flex-col gap-1 text-sm text-fg-secondary">
            {t("office")}
            <select
              value={which}
              onChange={(e) => setWhich(Number(e.target.value))}
              className="field min-h-11"
            >
              {offices.map((o, i) => (
                <option key={o.name} value={i}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <button type="submit" className="btn-secondary min-h-11">
        {t("keep")}
      </button>
    </form>
  );
}
