import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { db } from "@/lib/db/client";
import { readRefs, type ProvisionRef } from "@/lib/law/ask/refs";
import type { ProvisionHit } from "@/lib/law/search";
import {
  GUIDES,
  OFFICIAL_HELP,
  frictionOf,
  guideFor,
  type CountryGuide,
  type GuideFee,
} from "@/lib/config/guides/start-business";
import { eventPath, ZURICH } from "@/lib/government/governments";
import { CAUSIUS_URL } from "@/lib/places/needs";
import { cite } from "@/lib/i18n/config-catalog";

export const dynamic = "force-dynamic";

type Search = Promise<{ in?: string; form?: string }>;
type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "StartBusiness",
  });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

const keyOf = (ref: ProvisionRef) => `${ref.authority}:${ref.act}:${ref.article}`;

/** Each provision a guide cites, read from the published text Solon holds. */
async function lawFor(refs: readonly ProvisionRef[]) {
  const out = new Map<string, ProvisionHit>();
  for (const ref of refs) {
    if (out.has(keyOf(ref))) continue;
    const [hit] = await readRefs(db, [ref]).catch(() => []);
    if (hit) out.set(keyOf(ref), hit);
  }
  return out;
}

const money = (fees: readonly GuideFee[], locale: string) =>
  fees.length
    ? fees
        .map((f) =>
          new Intl.NumberFormat(locale, {
            style: "currency",
            currency: f.currency,
            maximumFractionDigits: 0,
          }).format(f.amount),
        )
        .join(" + ")
    : "—";

function Provision({ hit, label }: { hit: ProvisionHit | undefined; label: string }) {
  if (!hit) return <li className="text-fg-secondary">{label}</li>;
  const text = hit.text.replace(/\s+/g, " ").trim();
  return (
    <li className="min-w-0">
      <Link
        href={`/law/${hit.actId}#${hit.path}`}
        className="font-semibold text-fg-primary hover:underline"
      >
        {hit.heading} · {(hit.title ?? "").replace(/\s*\(.*$/, "")}
      </Link>
      <p className="mt-0.5 line-clamp-3 text-fg-secondary">{text}</p>
    </li>
  );
}

/** The first region a guide has filled in: what the comparison shows for it. */
const firstRegion = (g: CountryGuide) => Object.keys(g.regions)[0] ?? null;

/**
 * Work for yourself or found a company, anywhere a guide exists: the steps in
 * order on one page for the form the reader picks, with what each costs and
 * takes, the law it rests on (quoted from the text Solon holds) and where it
 * is done; then the same thing counted in every country Solon has a guide
 * for, so a place can see what it asks of a founder beside the others.
 * Facts: src/lib/config/guides/start-business/.
 */
export default async function StartABusinessPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "StartBusiness" });
  /** The guide's facts are written once, in English; their words in the reader's language. */
  const say = (english: string) => cite(english, locale);
  const query = await searchParams;
  const found = guideFor(query.in) ?? { guide: GUIDES[0]!, region: firstRegion(GUIDES[0]!) };
  const { guide, region } = found;
  const form = guide.forms.find((f) => f.id === query.form) ?? guide.forms[0]!;
  const all = guide.steps(region);
  const steps = all.filter((s) => s.forms.includes(form.id));
  const law = await lawFor([...all.flatMap((s) => s.law), ...guide.forms.flatMap((f) => f.law)]);
  const label = (ref: ProvisionRef) => `${ref.act} ${ref.article}`;
  const here = say((region && guide.regions[region]) || guide.name);
  const code = region ?? guide.country;
  const help = region ? OFFICIAL_HELP[region as keyof typeof OFFICIAL_HELP] : undefined;
  const causius = (workflow?: string) =>
    `${CAUSIUS_URL}/${["en", "de", "fr", "it"].includes(locale) ? locale : "en"}/matters?${new URLSearchParams(
      { ...(workflow ? { workflow } : {}), in: code },
    ).toString()}`;
  const hrefFor = (c: string, f?: string) =>
    `/do/start-a-business?${new URLSearchParams({ in: c, ...(f ? { form: f } : {}) }).toString()}`;
  const friction = frictionOf(steps);

  return (
    <main
      className="section-shell py-section"
      data-guide="start-a-business"
      data-country={guide.country}
    >
      <div className="kicker">{t("kicker", { place: here })}</div>
      {/* Every word of the title fits a 320px line in each language: no hyphen is needed, and `hyphens: auto` cut «fon-der» where none was. */}
      <h1 className="headline-caps mt-5 max-w-3xl text-3xl hyphens-manual sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-fg-primary">{t("lead")}</p>

      <nav aria-label={t("countries")} className="mt-6 flex flex-wrap gap-2 text-sm">
        {GUIDES.map((g) => {
          const c = firstRegion(g) ?? g.country;
          const on = g.country === guide.country;
          return (
            <Link
              key={g.country}
              href={hrefFor(c)}
              rel="nofollow"
              aria-current={on ? "page" : undefined}
              className={`rounded-control border px-3 py-2 ${on ? "border-strong font-semibold text-fg-primary" : "border-default text-fg-secondary"}`}
            >
              {say(g.regions[c] ?? g.name)}
            </Link>
          );
        })}
      </nav>

      {region === "CH-ZH" && (
        <Link
          href={eventPath(ZURICH, "starting-a-business")}
          className="mt-6 flex min-h-11 max-w-2xl flex-col justify-center rounded-surface border border-strong bg-surface-base p-4"
        >
          <span className="font-semibold text-fg-primary">{t("plan")} →</span>
          <span className="text-sm text-fg-secondary">{t("planHint")}</span>
        </Link>
      )}

      <h2 className="mt-10 text-xl font-semibold text-fg-primary">{t("ways")}</h2>
      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
        {guide.forms.map((f) => {
          const chosen = f.id === form.id;
          const counted = frictionOf(all.filter((s) => s.forms.includes(f.id)));
          return (
            <li
              key={f.id}
              data-form={f.id}
              aria-current={chosen ? "true" : undefined}
              className={`min-w-0 rounded-surface border bg-surface-base p-5 ${chosen ? "border-strong" : "border-default"}`}
            >
              <h3 className="font-semibold text-fg-primary">{say(f.name)}</h3>
              <dl className="mt-3 space-y-2 text-sm">
                {[
                  [t("capital"), say(f.capital)],
                  [t("liability"), say(f.liability)],
                  [t("register"), say(f.register)],
                  [t("stepsOffices"), `${counted.steps} · ${counted.offices}`],
                  [t("knownFees"), money(counted.fees, locale)],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3"
                  >
                    <dt className="text-fg-secondary">{k}</dt>
                    <dd className="text-fg-primary">{v}</dd>
                  </div>
                ))}
              </dl>
              {chosen ? (
                <p className="mt-4 text-sm font-semibold text-fg-primary">{t("thisForm")}</p>
              ) : (
                <Link href={hrefFor(code, f.id)} rel="nofollow" className="btn-frame mt-4">
                  {t("showSteps")}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="mt-12 text-xl font-semibold text-fg-primary">
        {t("stepsTitle", { form: say(form.name), place: here })}
      </h2>
      <p className="mt-2 text-sm text-fg-secondary">
        {friction.unknownFees > 0
          ? t("summaryUnknown", {
              steps: friction.steps,
              offices: friction.offices,
              fees: money(friction.fees, locale),
              unknown: friction.unknownFees,
            })
          : t("summary", {
              steps: friction.steps,
              offices: friction.offices,
              fees: money(friction.fees, locale),
            })}
      </p>
      <ol className="mt-4 space-y-4">
        {steps.map((step, i) => (
          <li
            key={step.id}
            data-step={step.id}
            className="min-w-0 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <div className="font-mono text-sm text-fg-tertiary">
              {String(i + 1).padStart(2, "0")} · {say(step.office)}
            </div>
            <h3 className="mt-1 text-lg font-semibold text-fg-primary">{say(step.title)}</h3>
            <p className="mt-2 text-fg-secondary">{say(step.body)}</p>
            {(step.fee || step.feeNote || step.time) && (
              <p className="mt-3 text-sm text-fg-primary">
                {[
                  step.feeNote
                    ? say(step.feeNote)
                    : step.fee && t("fee", { fee: money([step.fee], locale) }),
                  step.time && t("time", { time: say(step.time) }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {step.links.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2 text-sm font-semibold">
                {step.links.map((l) => (
                  <li key={l.url + l.label} className="min-w-0">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-fg-primary underline underline-offset-4"
                    >
                      {say(l.label)} ↗
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {step.causius && (
              <a
                href={causius(step.causius)}
                rel="nofollow"
                className="btn-frame mt-4"
                data-causius={step.causius}
              >
                {t("routes")}
              </a>
            )}
            {step.law.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-fg-primary">
                  {t("law")}
                </summary>
                <ul className="mt-2 space-y-3">
                  {step.law.map((ref) => (
                    <Provision key={keyOf(ref)} hit={law.get(keyOf(ref))} label={label(ref)} />
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ol>

      <section className="mt-12 rounded-surface border border-default bg-surface-base p-5 sm:p-6">
        <h2 className="font-semibold text-fg-primary">{t("helpTitle")}</h2>
        <p className="mt-2 text-fg-secondary">{t("helpBody", { place: here })}</p>
        <a href={causius()} rel="nofollow" className="btn-frame mt-4">
          {t("helpOpen")}
        </a>
        {help && (
          <p className="mt-4 text-sm text-fg-secondary">
            {t.rich("officialHelp", {
              name: say(help.name),
              note: say(help.note),
              link: (chunks) => (
                <a
                  href={help.page}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-fg-primary underline underline-offset-4"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        )}
      </section>

      <section className="mt-12" data-compare>
        <h2 className="text-xl font-semibold text-fg-primary">{t("compareTitle")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-fg-secondary">{t("compareLead")}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="text-fg-secondary">
              <tr>
                <th className="py-2 pr-4 font-medium">{t("colPlace")}</th>
                <th className="py-2 pr-4 font-medium">{t("colForm")}</th>
                <th className="py-2 pr-4 font-medium">{t("colSteps")}</th>
                <th className="py-2 pr-4 font-medium">{t("colOffices")}</th>
                <th className="py-2 font-medium">{t("colFees")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle border-y border-subtle">
              {GUIDES.flatMap((g) => {
                const r = firstRegion(g);
                const ss = g.steps(r);
                return (["sole", "company"] as const).flatMap((kind) => {
                  const f = g.forms.find((x) => x.kind === kind);
                  if (!f) return [];
                  const c = frictionOf(ss.filter((s) => s.forms.includes(f.id)));
                  return [
                    <tr key={`${g.country}-${f.id}`} data-compare-row={`${g.country}-${f.id}`}>
                      <td className="py-2 pr-4 text-fg-primary">
                        {say((r && g.regions[r]) || g.name)}
                      </td>
                      <td className="py-2 pr-4">
                        <Link
                          href={hrefFor(r ?? g.country, f.id)}
                          rel="nofollow"
                          className="text-fg-primary hover:underline"
                        >
                          {say(f.name)}
                        </Link>
                      </td>
                      <td className="py-2 pr-4">{c.steps}</td>
                      <td className="py-2 pr-4">{c.offices}</td>
                      <td className="py-2">
                        {c.unknownFees > 0
                          ? t("unpublished", { fees: money(c.fees, locale), count: c.unknownFees })
                          : money(c.fees, locale)}
                      </td>
                    </tr>,
                  ];
                });
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-8 text-xs text-fg-tertiary">
        {t("asOf", {
          date: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
            new Date(guide.readOn),
          ),
        })}
        {!region && <> {t("noRegion", { country: say(guide.name) })}</>}
      </p>
    </main>
  );
}
