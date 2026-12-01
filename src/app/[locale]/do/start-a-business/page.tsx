import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { db } from "@/lib/db/client";
import { readRefs } from "@/lib/law/ask/refs";
import type { ProvisionHit } from "@/lib/law/search";
import {
  BUSINESS_FORMS,
  FORM_FACTS,
  guideCovers,
  OFFICES,
  stepsFor,
  type BusinessForm,
  type GuideStep,
} from "@/lib/config/guides/start-business";
import { CAUSIUS_URL } from "@/lib/places/needs";

export const dynamic = "force-dynamic";

type Search = Promise<{ in?: string; form?: string }>;

export const metadata = {
  title: "Start working for yourself or a company in Switzerland — Solon",
  description:
    "The steps in order, for a sole proprietorship or a GmbH: what each costs and takes, the law it rests on, and where it is done.",
};

const regionOf = (code: string | undefined) => (guideCovers(code) ? code : "CH-ZH");
const formOf = (value: string | undefined): BusinessForm =>
  BUSINESS_FORMS.includes(value as BusinessForm) ? (value as BusinessForm) : "sole";

/** The law a step rests on, read from the published text Solon holds. */
async function lawFor(steps: readonly { law: GuideStep["law"] }[]) {
  const out = new Map<string, ProvisionHit>();
  for (const step of steps) {
    const hits = await readRefs(db, step.law).catch(() => []);
    step.law.forEach((ref) => {
      const hit = hits.find(
        (h) =>
          h.systematicNumber === ref.act &&
          h.heading.replace(/\s+/g, "").startsWith(`Art.${ref.article}`),
      );
      if (hit) out.set(`${ref.act}:${ref.article}`, hit);
    });
  }
  return out;
}

function Provision({ hit, label }: { hit: ProvisionHit | undefined; label: string }) {
  if (!hit) return <li className="text-fg-secondary">{label}</li>;
  const text = hit.text.replace(/\s+/g, " ").trim();
  return (
    <li className="min-w-0">
      <Link
        href={`/law/${hit.actId}#${hit.path}`}
        className="font-semibold text-fg-primary hover:underline"
      >
        {hit.heading} {hit.title ? `· ${hit.title.replace(/\s*\(.*$/, "")}` : ""}
      </Link>
      <p className="mt-0.5 line-clamp-3 text-fg-secondary">{text}</p>
    </li>
  );
}

/**
 * Start working for yourself or a company: the steps in order on one page,
 * for the form the reader picks, with what each costs and takes, the law it
 * rests on (quoted from the text Solon holds) and where it is done. The
 * official process is spread over the commercial register, the compensation
 * office, the tax administration, a bank and a notary; this is the one page
 * that puts them in order. Facts: src/lib/config/guides/start-business.ts.
 */
export default async function StartABusinessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Search;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const query = await searchParams;
  const region = regionOf(query.in);
  const form = formOf(query.form);
  const office = OFFICES[region];
  const all = stepsFor(region);
  const steps = all.filter((s) => s.forms.includes(form));
  const law = await lawFor([...all, ...BUSINESS_FORMS.map((f) => FORM_FACTS[f])]);
  const cite = (ref: GuideStep["law"][number]) => law.get(`${ref.act}:${ref.article}`);
  const label = (ref: GuideStep["law"][number]) => `Art. ${ref.article} SR ${ref.act}`;
  const causius = (workflow?: string) =>
    `${CAUSIUS_URL}/${["en", "de", "fr", "it"].includes(locale) ? locale : "en"}/matters?${new URLSearchParams(
      {
        ...(workflow ? { workflow } : {}),
        in: region,
      },
    ).toString()}`;
  const here = office?.place ?? "Switzerland";

  return (
    <main className="section-shell py-section" data-guide="start-a-business">
      <div className="kicker">Start a business · {here}</div>
      <h1 className="headline-caps mt-5 max-w-3xl text-3xl sm:text-5xl">
        Work for yourself or found a company
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-fg-primary">
        The official way runs through a register, a compensation office, the tax administration and,
        for a company, a bank and a notary, each with its own site. Here are the steps in order, for
        the form you pick: what each costs and takes, the law it rests on, and where it is done.
      </p>

      <h2 className="mt-12 text-xl font-semibold text-fg-primary">Two ways to start</h2>
      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        {BUSINESS_FORMS.map((f) => {
          const facts = FORM_FACTS[f];
          const chosen = f === form;
          return (
            <li
              key={f}
              data-form={f}
              aria-current={chosen ? "true" : undefined}
              className={`min-w-0 rounded-surface border bg-surface-base p-5 ${chosen ? "border-strong" : "border-default"}`}
            >
              <h3 className="font-semibold text-fg-primary">{facts.name}</h3>
              <dl className="mt-3 space-y-2 text-sm">
                {[
                  ["Capital", facts.capital],
                  ["Who pays its debts", facts.liability],
                  ["Commercial register", facts.register],
                  ...(office
                    ? [["Register fee", f === "sole" ? office.sole.fee : office.gmbh.fee]]
                    : []),
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-3"
                  >
                    <dt className="text-fg-secondary">{k}</dt>
                    <dd className="text-fg-primary">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-fg-tertiary">
                {facts.law.map((r) => cite(r)?.heading ?? label(r)).join(" · ")} SR 220
              </p>
              {chosen ? (
                <p className="mt-4 text-sm font-semibold text-fg-primary">
                  The steps below are for this form.
                </p>
              ) : (
                <Link
                  href={`/do/start-a-business?${new URLSearchParams({ in: region, form: f }).toString()}`}
                  rel="nofollow"
                  className="btn-frame mt-4"
                >
                  Show the steps for this form
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="mt-12 text-xl font-semibold text-fg-primary">
        The steps for a {FORM_FACTS[form].name.toLowerCase()}
      </h2>
      <ol className="mt-4 space-y-4">
        {steps.map((step, i) => (
          <li
            key={step.id}
            data-step={step.id}
            className="min-w-0 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          >
            <div className="font-mono text-sm text-fg-tertiary">
              {String(i + 1).padStart(2, "0")}
            </div>
            <h3 className="mt-1 text-lg font-semibold text-fg-primary">{step.title}</h3>
            <p className="mt-2 text-fg-secondary">{step.body}</p>
            {(step.cost || step.time) && (
              <p className="mt-3 text-sm text-fg-primary">
                {[step.cost && `Cost: ${step.cost}`, step.time && `Time: ${step.time}`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {step.links.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2 text-sm font-semibold">
                {step.links.map((l) => (
                  <li key={l.url} className="min-w-0">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-fg-primary underline underline-offset-4"
                    >
                      {l.label} ↗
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
                Find the routes open to you, with Causius
              </a>
            )}
            {step.law.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-fg-primary">
                  The law this rests on
                </summary>
                <ul className="mt-2 space-y-3">
                  {step.law.map((ref) => (
                    <Provision
                      key={`${ref.act}:${ref.article}`}
                      hit={cite(ref)}
                      label={label(ref)}
                    />
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ol>

      <section className="mt-12 rounded-surface border border-default bg-surface-base p-5 sm:p-6">
        <h2 className="font-semibold text-fg-primary">Do it with help</h2>
        <p className="mt-2 text-fg-secondary">
          Causius, the fleet&rsquo;s legal agent, opens a case for {here}: it reads these rules for
          your situation, keeps the deadlines and drafts the forms and statutes. You decide what is
          sent; the notary&rsquo;s deed and the register&rsquo;s entry stay with them.
        </p>
        <a href={causius()} rel="nofollow" className="btn-frame mt-4">
          Open a case in Causius
        </a>
      </section>

      <p className="mt-8 text-xs text-fg-tertiary">
        Offices, fees and times as each office&rsquo;s own page stated them on 1 December 2026; the
        law as Solon holds its published text today. Legal information, not legal advice.
        {!office &&
          " The cantonal office for this canton is not on this page yet: the federal steps apply everywhere."}
      </p>
    </main>
  );
}
