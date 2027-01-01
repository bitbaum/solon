"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { kept, wantsStore as store } from "@/lib/wants/device";
import type { Said } from "@/lib/wants/store";
import type { ElsewhereView, WantView } from "@/lib/wants/view";

interface Answer {
  said: Record<string, Said>;
  profiles?: { id: string; name: string; handle: string }[] | null;
}

const PRESS = "btn-secondary min-h-12 flex-1 text-base";
const QUIET =
  "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4";

/** The same thing somewhere else: what stays first, so nobody thinks a move leaves it behind. */
function Elsewhere({ found }: { found: ElsewhereView }) {
  const t = useTranslations("Wants");
  const locale = useLocale();
  return (
    <details className="mt-3" data-elsewhere>
      <summary className="min-h-11 cursor-pointer text-fg-primary underline underline-offset-4">
        {t("elsewhere")}
      </summary>
      <div lang="en" className="mt-2 space-y-4">
        <p className="text-fg-primary">{found.stays}</p>
        {found.options.map((o) => (
          <div key={o.place} className="border-l-2 border-default pl-3">
            <h3 className="font-semibold text-fg-primary">{o.place}</h3>
            <p className="text-fg-primary">{o.cost ?? t("notRead")}</p>
            {o.known && <p className="text-sm text-fg-secondary">{o.known}</p>}
            {o.move && (
              <Link href={o.move} className="btn-primary my-2 flex min-h-12 w-full text-base">
                <span lang={locale}>{t("moveSteps")}</span>
              </Link>
            )}
            {o.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                rel="noreferrer"
                target="_blank"
                className="mr-4 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                {l.label}
              </a>
            ))}
          </div>
        ))}
        <p className="text-sm text-fg-secondary">{t("readOn", { date: found.readOn })}</p>
      </div>
    </details>
  );
}

type Own = NonNullable<Answer["profiles"]>[number];

/** "I can do this": under the one name a person has, or whichever of several they pick. */
function Offer({
  profiles,
  offered,
  send,
}: {
  profiles: readonly Own[];
  offered: Said["offers"];
  send: (profile: string, on: boolean) => void;
}) {
  const t = useTranslations("Wants");
  if (!profiles.length)
    return (
      <Link href="/profiles" className={QUIET}>
        {t("offer")}
      </Link>
    );
  const buttons = profiles.map((p) => {
    const on = offered.some((o) => o.handle === p.handle);
    return (
      <button key={p.id} type="button" onClick={() => send(p.id, !on)} className={QUIET}>
        {on ? t("withdrawAs", { name: p.name }) : t("offerAs", { name: p.name })}
      </button>
    );
  });
  if (profiles.length === 1) return buttons;
  return (
    <details className="w-full">
      <summary className={`${QUIET} cursor-pointer`}>{t("offer")}</summary>
      <div className="flex flex-col items-start">{buttons}</div>
    </details>
  );
}

/**
 * The things behind one door: who answers each in this town, how many say they need it, and who
 * offers it. Where nobody is found, saying so is the thing to press.
 */
export default function WantRows({ town, wants }: { town: string; wants: readonly WantView[] }) {
  const t = useTranslations("Wants");
  const text = store.useText();
  const mine = useMemo(() => kept(text), [text]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [problem, setProblem] = useState<"slow" | "failed" | null>(null);

  useEffect(() => {
    let gone = false;
    fetch(`/api/wants?town=${encodeURIComponent(town)}`)
      .then((r) => (r.ok ? (r.json() as Promise<Answer>) : null))
      .then((a) => !gone && a && setAnswer(a))
      .catch(() => {});
    return () => void (gone = true);
  }, [town]);

  async function send(body: Record<string, unknown>): Promise<boolean> {
    setProblem(null);
    const res = await fetch("/api/wants", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ town, ...body }),
    }).catch(() => null);
    if (!res?.ok) return (setProblem(res?.status === 429 ? "slow" : "failed"), false);
    const { said } = (await res.json()) as Answer;
    setAnswer((a) => ({ profiles: a?.profiles, said }));
    return true;
  }

  async function need(want: string, on: boolean) {
    const device = mine?.device ?? crypto.randomUUID();
    if (!(await send({ want, device, on }))) return;
    const key = `${town}/${want}`;
    const rest = (mine?.said ?? []).filter((k) => k !== key);
    store.write(JSON.stringify({ device, said: on ? [...rest, key] : rest }));
  }

  const profiles = answer?.profiles;
  return (
    <ul className="space-y-3" data-wants>
      {wants.map((w) => {
        const said = answer?.said[w.id];
        const pressed = Boolean(mine?.said.includes(`${town}/${w.id}`));
        const offered = said?.offers ?? [];
        return (
          <li key={w.id} className="rounded-surface border border-default bg-surface-base p-4">
            <h2 className="text-lg font-semibold text-fg-primary">{w.title}</h2>
            {w.ways.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {w.ways.map((way) => (
                  <Link key={way.kind} href={way.href} className={PRESS}>
                    {t(way.kind, { count: way.count ?? 0 })}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-fg-secondary">{t("nobody")}</p>
            )}
            {offered.length > 0 && (
              <p className="mt-3 text-fg-primary">
                {t("offeredBy")}{" "}
                {offered.map((o, i) => (
                  <span key={o.handle}>
                    {i > 0 && ", "}
                    <Link href={`/people/${o.handle}`} className="underline underline-offset-4">
                      {o.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            {(said?.need ?? 0) > 0 && (
              <p className="mt-2 text-sm text-fg-secondary">
                {t("needCount", { count: said!.need })}
              </p>
            )}
            {w.elsewhere && <Elsewhere found={w.elsewhere} />}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                aria-pressed={pressed}
                onClick={() => void need(w.id, !pressed)}
                className={
                  w.ways.length === 0 && !pressed
                    ? "btn-primary min-h-12 flex-1 text-base"
                    : "min-h-11 text-sm text-fg-secondary underline underline-offset-4"
                }
              >
                {pressed ? t("counted") : w.ways.length === 0 ? t("need") : t("needMore")}
              </button>
              <Offer
                profiles={profiles ?? []}
                offered={offered}
                send={(profile, on) => void send({ want: w.id, profile, on })}
              />
            </div>
          </li>
        );
      })}
      {problem && (
        <li role="status" className="text-fg-primary">
          {t(problem)}
        </li>
      )}
    </ul>
  );
}
