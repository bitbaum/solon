"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import { deviceStore } from "@/lib/device-store";
import {
  addCase,
  addDays,
  readFile,
  saveWriter,
  today,
  useFileText,
} from "@/lib/government/my-file";
import {
  ANSWER_DAYS,
  readyForm,
  readyMailto,
  readyMessage,
  readyText,
  type ReadyView,
} from "@/lib/government/ready-text";
import OfficeLetter from "./office-letter";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

/** What was written up already, by message and what was said: opening a chat again asks no model again. */
const written = deviceStore("solon.ready");
const KEPT = 20;
const keyOf = (id: string, said: string) => `${id}|${said}`;
function writtenUp(json: string | null | undefined): [key: string, what: string][] {
  try {
    const list: unknown = JSON.parse(json ?? "[]");
    return Array.isArray(list)
      ? list.filter(
          (e): e is [string, string] =>
            Array.isArray(e) && e.length === 2 && e.every((x) => typeof x === "string"),
        )
      : [];
  } catch {
    return [];
  }
}
const keep = (key: string, what: string) =>
  written.write(
    JSON.stringify(
      [[key, what], ...writtenUp(written.read()).filter(([k]) => k !== key)].slice(0, KEPT),
    ),
  );
/** Being written up now, so two views of one answer ask once. */
const asking = new Set<string>();

/**
 * One sentence, one press: the message is finished when a person sees it, and
 * goes from their own mail or messenger. Only what they said goes to a model,
 * which writes it up in German; where none answers, their own words stand.
 */
export default function ReadyMessage({ ready, said }: { ready: ReadyView; said?: string }) {
  const t = useTranslations("Government.ready");
  const format = useFormatter();
  const kept = written.useText();
  const file = useFileText();
  const writer = useMemo(() => readFile(file).writer, [file]);
  const [name, setName] = useState<string | null>(null);
  const [edited, setEdited] = useState<string | null>(null);
  const [state, setState] = useState<"copied" | "failed" | "sent" | null>(null);
  const target = useMemo(() => readyForm(ready.id), [ready.id]);
  const form = useAiForm({
    target: target.key,
    fields: target.fields,
    endpoint: FORMS_ENDPOINT,
    pageContext: () => ready.title,
  });
  const key = said ? keyOf(ready.id, said) : null;
  const before = key ? writtenUp(kept).find(([k]) => k === key)?.[1] : undefined;
  const what = form.text("what") || before || "";
  const { fill } = form;
  useEffect(() => {
    if (!said || !key || kept === undefined || before !== undefined || asking.has(key)) return;
    asking.add(key);
    void fill(said).then((result) => {
      const wrote = result.ok ? result.values.what : null;
      keep(key, typeof wrote === "string" && wrote.trim() ? wrote : said);
    });
  }, [said, key, kept, before, fill]);

  const street = [writer?.street, writer?.town].filter(Boolean).join(", ");
  const body = edited ?? readyText(ready, { what, street, today: today() });
  const from = name ?? writer?.name ?? "";
  const message = readyMessage(body, from);
  const box = "rounded-surface border-2 border-strong bg-surface-base p-4 sm:p-5";

  if (said && !what)
    return (
      <section className={box} data-ready={ready.id} aria-busy="true">
        <p role="status" className="text-lg text-fg-primary">
          {t("writing")}
        </p>
      </section>
    );
  if (ready.signed && what)
    return (
      <section className={`${box} space-y-4`} data-ready={ready.id}>
        <p className="text-lg font-semibold text-fg-primary">{t("sign")}</p>
        <OfficeLetter
          key={what}
          recipient={[]}
          email={null}
          about={ready.subject}
          message={body}
          ready
        />
      </section>
    );

  const rememberName = () => {
    if (name !== null && name.trim())
      saveWriter({ street: "", town: "", email: "", ...writer, name: name.trim() });
  };
  const share = async () => {
    rememberName();
    try {
      if (navigator.share) await navigator.share({ text: message });
      else {
        await navigator.clipboard.writeText(message);
        setState("copied");
      }
    } catch (error) {
      // Closing the list of apps is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setState("failed");
    }
  };
  const due = addDays(today(), ANSWER_DAYS);
  const onSent = () => {
    addCase({
      title: ready.title,
      subject: ready.subject,
      office: t(`to.${ready.to}`),
      recipient: [],
      ...(ready.email ? { email: ready.email } : {}),
      sentOn: today(),
      dueOn: due,
    });
    setState("sent");
  };
  return (
    <section className={`${box} space-y-4`} data-ready={ready.id}>
      {!said && <SayIt form={form} filled={Boolean(what)} placeholder={ready.example} />}
      {what && (
        <>
          <p className="text-lg font-semibold text-fg-primary">{t(`for.${ready.to}`)}</p>
          {body.includes("…") && <p className="text-fg-primary">{t("gaps")}</p>}
          {!writer?.name && (
            <label className="flex flex-col gap-1 text-fg-primary">
              {t("name")}
              <input
                value={from}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                maxLength={200}
                className="field min-h-14 text-lg"
              />
            </label>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={readyMailto(ready.email ?? "", ready.subject, message)}
              onClick={rememberName}
              className="btn-primary min-h-14 text-lg"
              data-ready-send
            >
              {t("mail")}
            </a>
            <button
              type="button"
              onClick={() => void share()}
              className="btn-secondary min-h-14 text-lg"
            >
              {t("share")}
            </button>
          </div>
          <p
            lang="de"
            className="whitespace-pre-wrap rounded-surface bg-surface-raised p-4 text-base text-fg-primary"
            data-ready-text
          >
            {message}
          </p>
          <div role="status" className="text-fg-primary">
            {state === "sent" ? (
              <>
                {t("sent", {
                  date: format.dateTime(new Date(`${due}T12:00:00Z`), {
                    dateStyle: "long",
                    timeZone: "UTC",
                  }),
                })}{" "}
                <Link href="/government/mine" className="underline underline-offset-4">
                  {t("mine")}
                </Link>
              </>
            ) : state ? (
              t(state)
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-5">
            {state !== "sent" && (
              <button
                type="button"
                onClick={onSent}
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {t("isSent")}
              </button>
            )}
          </div>
          <Disclosure title={t("change")}>
            <textarea
              value={body}
              onChange={(e) => setEdited(e.target.value)}
              rows={9}
              maxLength={6000}
              aria-label={t("change")}
              lang="de"
              className="field w-full"
            />
          </Disclosure>
        </>
      )}
    </section>
  );
}
