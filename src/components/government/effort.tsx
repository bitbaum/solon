import { useLocale, useTranslations } from "next-intl";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import type { Effort as EffortOf, Load } from "@/lib/config/services/effort";
import { textIn, type TaskText } from "@/lib/config/services/types";
import type { LawLink } from "@/lib/government/law-links";

const LOADS = ["trips", "papers", "signatures"] as const satisfies readonly (keyof Load)[];

/** What a dealing takes out of a person, what it could take, and each demand questioned. */
export default function Effort({
  effort,
  cost,
  time,
  law,
}: {
  effort: EffortOf;
  cost: string | null;
  time: string | null;
  /** The articles behind each demand, in its order. */
  law: readonly (readonly LawLink[])[];
}) {
  const t = useTranslations("Government.effort");
  const locale = useLocale();
  const say = (text: TaskText) => textIn(text, locale);
  // What takes nothing now is not worth a row.
  const rows = LOADS.filter((k) => effort.now[k] > 0);
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  return (
    <section className="space-y-4" aria-labelledby="do-effort" data-effort>
      <h2 id="do-effort" className="headline text-2xl text-fg-primary">
        {t("title")}
      </h2>
      {effort.spare && <p className="text-lg text-fg-primary">{say(effort.spare)}</p>}
      {rows.length > 0 && (
        <table className="w-full text-left text-base">
          <thead>
            <tr className="border-b border-default text-sm text-fg-secondary">
              <td />
              <th scope="col" className="py-2 pr-3 font-normal">
                {t("now")}
              </th>
              <th scope="col" className="py-2 font-normal">
                {t("could")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k} className="border-b border-subtle">
                <th scope="row" className="py-3 pr-3 font-normal text-fg-primary">
                  {t(k)}
                </th>
                <td className="py-3 pr-3 text-xl font-semibold tabular-nums">{effort.now[k]}</td>
                <td className="py-3 text-xl font-semibold tabular-nums">{effort.could[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {(cost || time) && (
        <p className="text-sm text-fg-secondary">{[cost, time].filter(Boolean).join(" · ")}</p>
      )}
      <Disclosure title={t("why")} hint={effort.asked.map((a) => say(a.what)).join(" · ")}>
        <ul className="space-y-6">
          {effort.asked.map((a, i) => (
            <li key={i} className="space-y-1">
              <h3 className="font-semibold text-fg-primary">{say(a.what)}</h3>
              <p className="text-fg-secondary">{say(a.why)}</p>
              <p className="text-fg-primary">
                <strong>{t(`needed.${a.needed}`)}</strong> {say(a.instead)}
              </p>
              {(law[i]?.length ?? 0) > 0 && (
                <p className="flex flex-wrap gap-x-5 text-sm">
                  {law[i]!.map((l) =>
                    l.href ? (
                      <a key={l.label} href={l.href} className={link}>
                        {l.label}
                      </a>
                    ) : (
                      <span
                        key={l.label}
                        className="inline-flex min-h-11 items-center text-fg-secondary"
                      >
                        {l.label}
                      </span>
                    ),
                  )}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-fg-tertiary">{t("view")}</p>
      </Disclosure>
      <Link
        href={`/change?in=${encodeURIComponent(effort.in)}&q=${encodeURIComponent(say(effort.change))}`}
        className="btn-secondary min-h-12 text-base"
      >
        {t("change")}
      </Link>
    </section>
  );
}
