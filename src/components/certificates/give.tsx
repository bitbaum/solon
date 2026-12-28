"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import Disclosure from "@/components/ui/disclosure";
import { Link, useRouter } from "@/i18n/navigation";
import {
  endKind,
  giveCertificate,
  saveKind,
  stopCertificate,
  type Problem,
} from "@/lib/certificates/actions";
import { LAW_ANSWERS, PAYERS, showCode } from "@/lib/certificates/rules";
import type { OwnKind } from "@/lib/certificates/store";
import { readSaid, saidStore } from "@/lib/certificates/said";
import { CERTIFICATES_PATH } from "@/lib/certificates/wish";
import type { ConfirmText } from "@/lib/certificates/confirm";
import { BIG } from "./look";
import Questions from "./questions";

/** Writes down something this person checks. The first time it also asks who they are. */
function NewKind({
  first,
  confirm,
  done,
}: {
  first: boolean;
  confirm?: ConfirmText;
  done: (id: string) => void;
}) {
  const t = useTranslations("Certificates");
  const written = readSaid(saidStore.useText());
  // Whether the law wants a paper besides is not for a landlord or a neighbour to say.
  const said = confirm
    ? { what: confirm.what, asks: confirm.asks, price: t("free"), law: "unsure" }
    : { ...written, law: undefined };
  const ask = (key: "name" | "reach" | "what" | "asks" | "price" | "law") => ({
    key,
    ask: t(`q.${key}`),
    hint: t(`qHint.${key}`),
    short: t(`short.${key}`),
  });
  const known = Object.fromEntries(
    Object.entries({ what: said.what, asks: said.asks, price: said.price, law: said.law }).filter(
      ([, v]) => v,
    ),
  ) as Record<string, string>;
  return (
    <Questions
      // What was said is read from the browser a moment after the page is there.
      key={JSON.stringify(known)}
      known={known}
      questions={[
        ask("what"),
        { ...ask("asks"), lines: true },
        { ...ask("price"), quick: t("free") },
        {
          ...ask("law"),
          options: LAW_ANSWERS.map((value) => ({ value, label: t(`lawAnswer.${value}`) })),
        },
        ...(first ? [ask("name"), ask("reach")] : []),
      ]}
      save={t("save")}
      send={async (v) => {
        const saved = await saveKind({
          name: v.name,
          reach: v.reach,
          what: v.what ?? "",
          asks: v.asks ?? "",
          price: v.price ?? "",
          law: v.law ?? "",
        });
        if ("problem" in saved) return saved.problem;
        if (!confirm) saidStore.write(null);
        done(saved.ok);
        return null;
      }}
    />
  );
}

function GiveTo({
  kind,
  confirm,
  done,
}: {
  kind: OwnKind;
  confirm?: ConfirmText;
  done: (code: string) => void;
}) {
  const t = useTranslations("Certificates");
  return (
    <Questions
      known={confirm ? { paid: "nobody" } : {}}
      questions={[
        {
          key: "who",
          ask: t("q.who"),
          hint: confirm?.who ?? t("qHint.who"),
          short: t("short.who"),
        },
        {
          key: "saw",
          ask: t("q.saw"),
          hint: kind.asks.map((a) => `• ${a}`).join("\n"),
          short: t("short.saw"),
          options: [
            { value: "yes", label: t("sawAll") },
            { value: "no", label: t("sawNot"), stop: t("sawStop") },
          ],
        },
        {
          key: "paid",
          ask: t("q.paid"),
          hint: t("qHint.paid"),
          short: t("short.paid"),
          options: PAYERS.map((value) => ({ value, label: t(`payer.${value}`) })),
        },
      ]}
      save={t("giveIt")}
      send={async (v) => {
        const given = await giveCertificate({
          kindId: kind.id,
          holder: v.who ?? "",
          paidBy: v.paid ?? "",
        });
        if ("problem" in given) return given.problem;
        done(given.ok);
        return null;
      }}
    />
  );
}

/** A press that cannot be taken back asks once more, in words. */
function Sure({
  label,
  sure,
  act,
}: {
  label: string;
  sure: string;
  act: () => Promise<Problem | null>;
}) {
  const t = useTranslations("Certificates");
  const [asked, setAsked] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  if (!asked)
    return (
      <button
        type="button"
        className="btn-secondary min-h-12 text-base"
        onClick={() => setAsked(true)}
      >
        {label}
      </button>
    );
  return (
    <div className="space-y-3" role="alert">
      <p className="text-base font-semibold text-fg-primary">
        {problem ? t(`problems.${problem}`) : sure}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary min-h-12 text-base"
          onClick={() => void act().then(setProblem, () => setProblem("failed"))}
        >
          {t("yes")}
        </button>
        <button
          type="button"
          className="btn-secondary min-h-12 text-base"
          onClick={() => setAsked(false)}
        >
          {t("no")}
        </button>
      </div>
    </div>
  );
}

type Doing = { new: true } | { giving: string } | null;

/** For whoever checks others: give a certificate, write down something new, see and stop the old ones. */
export default function Give({
  kinds,
  confirm,
}: {
  kinds: OwnKind[] | null;
  /** Somebody was asked to confirm one thing: the page starts there. */
  confirm?: ConfirmText;
}) {
  const t = useTranslations("Certificates");
  const format = useFormatter();
  const router = useRouter();
  const open = (kinds ?? []).filter((k) => !k.closed);
  const [doing, setDoing] = useState<Doing>(() => {
    if (!confirm) return null;
    const before = open.find((k) => k.title === confirm.what);
    return before ? { giving: before.id } : { new: true };
  });
  const day = (d: string) =>
    format.dateTime(new Date(`${d}T12:00:00Z`), { dateStyle: "long", timeZone: "UTC" });
  const back = (
    <button type="button" className={`btn-secondary ${BIG}`} onClick={() => setDoing(null)}>
      {t("leave")}
    </button>
  );
  const giving = doing && "giving" in doing && open.find((k) => k.id === doing.giving);

  if (giving)
    return (
      <div className="space-y-10">
        <p className="text-lg text-fg-secondary">{giving.title}</p>
        <GiveTo
          kind={giving}
          confirm={giving.title === confirm?.what ? confirm : undefined}
          done={(code) => router.push(`${CERTIFICATES_PATH}/${code}?new=1`)}
        />
        {back}
      </div>
    );
  // Just written down: the page is on its way with it.
  if (doing && "giving" in doing)
    return (
      <p role="status" className="text-lg text-fg-primary">
        {t("busy")}
      </p>
    );
  if (!kinds?.length || doing)
    return (
      <div className="space-y-10">
        <NewKind
          first={!kinds}
          confirm={confirm}
          done={(id) => {
            router.refresh();
            setDoing({ giving: id });
          }}
        />
        {Boolean(kinds?.length) && back}
      </div>
    );
  return (
    <div className="space-y-8" data-mine>
      {kinds.map((kind) => (
        <section
          key={kind.id}
          className="space-y-4 rounded-surface border border-default bg-surface-base p-5"
        >
          <h2 className="headline text-2xl text-fg-primary [overflow-wrap:anywhere]">
            {kind.title}
          </h2>
          {kind.closed ? (
            <p className="text-base text-fg-secondary">{t("closed")}</p>
          ) : (
            <button
              type="button"
              className={`btn-primary ${BIG}`}
              onClick={() => setDoing({ giving: kind.id })}
            >
              {t("giveTo")}
            </button>
          )}
          {kind.latest.length > 0 && (
            <Disclosure title={t("youGave", { n: kind.given })}>
              <ul className="divide-y divide-subtle">
                {kind.latest.map((c) => (
                  <li key={c.code} className="space-y-3 py-4">
                    <p className="text-lg text-fg-primary [overflow-wrap:anywhere]">
                      <Link
                        href={`${CERTIFICATES_PATH}/${c.code}`}
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                      >
                        {c.holder || showCode(c.code)}
                      </Link>
                      <span className="block text-base text-fg-secondary">
                        {c.stoppedOn ? t("stoppedOn", { date: day(c.stoppedOn) }) : day(c.givenOn)}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {!c.stoppedOn && (
                        <Sure
                          label={t("stop")}
                          sure={t("stopSure")}
                          act={async () => {
                            const r = await stopCertificate({ code: c.code, forget: false });
                            if ("problem" in r) return r.problem;
                            router.refresh();
                            return null;
                          }}
                        />
                      )}
                      {c.holder && (
                        <Sure
                          label={t("forget")}
                          sure={t("forgetSure")}
                          act={async () => {
                            const r = await stopCertificate({ code: c.code, forget: true });
                            if ("problem" in r) return r.problem;
                            router.refresh();
                            return null;
                          }}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Disclosure>
          )}
          {!kind.closed && (
            <Sure
              label={t("close")}
              sure={t("closeSure")}
              act={async () => {
                const r = await endKind(kind.id);
                if ("problem" in r) return r.problem;
                router.refresh();
                return null;
              }}
            />
          )}
        </section>
      ))}
      <button
        type="button"
        className={`btn-secondary ${BIG}`}
        onClick={() => setDoing({ new: true })}
      >
        {t("another")}
      </button>
    </div>
  );
}
