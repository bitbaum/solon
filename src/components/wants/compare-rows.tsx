"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Door } from "@/lib/config/services/doors";
import type { Row, Side } from "@/lib/wants/compare";
import { kept, wantsStore } from "@/lib/wants/device";
import type { Reported } from "@/lib/wants/reports";

interface Compared {
  slug: string;
  name: string;
  currency: string;
}
type ByTown = Record<string, Record<string, Reported>>;

/** The six doors of two towns: open one, and each want stands with both answers. */
export default function CompareRows({
  towns,
  doors,
}: {
  towns: readonly [Compared, Compared];
  doors: readonly { door: Door; rows: readonly Row[] }[];
}) {
  const t = useTranslations("Wants");
  const [said, setSaid] = useState<ByTown>({});
  const slugs = towns.map((x) => x.slug).join(" ");

  useEffect(() => {
    let gone = false;
    for (const town of slugs.split(" "))
      fetch(`/api/wants/reports?town=${encodeURIComponent(town)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((a: { reported: ByTown[string] } | null) => {
          if (a && !gone) setSaid((s) => ({ ...s, [town]: a.reported }));
        })
        .catch(() => {});
    return () => void (gone = true);
  }, [slugs]);

  return (
    <div className="max-w-3xl space-y-3" data-compare>
      {doors.map(({ door, rows }) => (
        <details key={door} className="rounded-surface border border-default bg-surface-base p-4">
          <summary className="min-h-11 cursor-pointer text-lg font-semibold text-fg-primary">
            {t(`doors.${door}`)}
          </summary>
          <ul className="mt-3 space-y-6">
            {rows.map((row) => (
              <li key={row.want}>
                <h3 className="font-semibold text-fg-primary">{row.title}</h3>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  {towns.map((town, i) => (
                    <TownSide
                      key={town.slug}
                      town={town}
                      want={row.want}
                      side={row.sides[i]!}
                      reported={said[town.slug]?.[row.want]}
                      onSaid={(reported) => setSaid((s) => ({ ...s, [town.slug]: reported }))}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

const QUIET = "min-h-11 text-sm text-fg-secondary underline underline-offset-4";
const FIELD = "min-h-11 w-full rounded-surface border border-default bg-surface-base px-3";

function TownSide({
  town,
  want,
  side,
  reported,
  onSaid,
}: {
  town: Compared;
  want: string;
  side: Side;
  reported?: Reported;
  onSaid: (all: Record<string, Reported>) => void;
}) {
  const t = useTranslations("Wants");
  const [problem, setProblem] = useState<"slow" | "failed" | null>(null);
  const [done, setDone] = useState(false);
  const help = side.ways.find((w) => w.kind === "help");
  const among = side.ways.find((w) => w.kind === "among");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = (name: string) => {
      const x = String(form.get(name) ?? "").trim();
      return x ? Math.round(Number(x)) : null;
    };
    const mine = kept(wantsStore.read());
    const device = mine?.device ?? crypto.randomUUID();
    setProblem(null);
    const res = await fetch("/api/wants/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        town: town.slug,
        want,
        device,
        cost: amount("cost"),
        days: amount("days"),
      }),
    }).catch(() => null);
    if (!res?.ok) return setProblem(res?.status === 429 ? "slow" : "failed");
    wantsStore.write(JSON.stringify({ device, said: mine?.said ?? [] }));
    onSaid(((await res.json()) as { reported: Record<string, Reported> }).reported);
    setDone(true);
  }

  return (
    <div className="space-y-1 border-l-2 border-default pl-3" data-town={town.slug}>
      <p className="text-sm font-semibold text-fg-secondary">{town.name}</p>
      {side.official ? (
        <>
          <Link href={side.official.href} className="text-fg-primary underline underline-offset-4">
            {side.official.title}
          </Link>
          {side.official.fee && <p className="text-sm text-fg-primary">{side.official.fee}</p>}
          {side.official.time && <p className="text-sm text-fg-primary">{side.official.time}</p>}
        </>
      ) : (
        side.ways.length === 0 && <p className="text-fg-secondary">{t("nobody")}</p>
      )}
      {help && (
        <p>
          <Link href={help.href} className="text-sm underline underline-offset-4">
            {t("help", { count: help.count ?? 0 })}
          </Link>
        </p>
      )}
      {among && (
        <p>
          <Link href={among.href} className="text-sm underline underline-offset-4">
            {t("among")}
          </Link>
        </p>
      )}
      {reported && (
        <p className="text-sm text-fg-primary" data-reported>
          {t("residents", { count: reported.n })}
          {reported.cost !== null && ` ${town.currency} ${reported.cost}.`}
          {reported.days !== null && ` ${t("daysSaid", { count: reported.days })}`}
        </p>
      )}
      <details>
        <summary className={`${QUIET} cursor-pointer`}>{t("tell")}</summary>
        <form onSubmit={send} className="mt-2 space-y-2">
          <label className="block text-sm">
            {t("cost", { currency: town.currency })}
            <input name="cost" type="number" min={0} inputMode="numeric" className={FIELD} />
          </label>
          <label className="block text-sm">
            {t("days")}
            <input name="days" type="number" min={0} inputMode="numeric" className={FIELD} />
          </label>
          <button type="submit" className="btn-secondary min-h-11 w-full">
            {t("send")}
          </button>
          <p role="status" className="text-sm text-fg-secondary">
            {problem ? t(problem) : done ? t("thanks") : t("emptyTakesBack")}
          </p>
        </form>
      </details>
    </div>
  );
}
