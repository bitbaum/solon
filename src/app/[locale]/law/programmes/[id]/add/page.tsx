import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link, getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { MODEL_TEXTS } from "@/lib/config/law/models";
import { textIn } from "@/lib/config/services/types";
import { db } from "@/lib/db/client";
import { namesOn } from "@/lib/law/amend/pseudonym";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { findChoices } from "@/lib/law/models/choices";
import { modelActs } from "@/lib/law/models/sync";
import { STARTING_ACTS_SHOWN, startingActs, type StartingAct } from "@/lib/law/programme/sources";
import { loadProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;
type SearchParams = Promise<{ way?: string; q?: string }>;

const WAYS = ["existing", "elsewhere", "template", "new"] as const;
type Way = (typeof WAYS)[number];

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({ locale: toLocale((await params).locale), namespace: "Reform" });
  return { title: t("add.title"), robots: { index: false } };
}

/**
 * Add a draft to a programme: four ways as one list, then, for three of
 * them, the one thing that way needs (an act of the place, an act from
 * elsewhere, a template). Each ends in the ordinary page that starts such a
 * draft, which puts it into the programme and comes back.
 */
export default async function AddDraftPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { locale: raw, id } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const programme = await loadProgramme(db, id);
  if (!programme) notFound();
  const t = await getTranslations({ locale, namespace: "Reform" });
  const names = await loadAuthorityNames(locale);
  const place = authorityName(names, programme.authority);
  const query = await searchParams;
  const way = WAYS.find((w) => w === query.way) as Way | undefined;
  const q = (query.q ?? "").trim().slice(0, 100);
  const back = `/law/programmes/${programme.id}`;
  const here = `${back}/add`;
  const session = await auth().catch(() => null);
  const isAuthor = session
    ? namesOn({ via: "account", actorId: session.actorId }, programme.id).includes(programme.author)
    : false;
  const shell = "section-shell py-section-tight max-md:pt-6";
  const row = "block min-h-14 py-4 hover:opacity-80";
  const list = "divide-y divide-subtle border-y border-subtle";
  const texts = await modelActs(db, MODEL_TEXTS);
  const blank = texts.find((m) => m.text.provisions.length === 0);
  const templates = texts.filter((m) => m.text.provisions.length > 0);
  const starts = (actId: string) =>
    `/law/${actId}/adopt?for=${programme.authority}&programme=${programme.id}`;

  const frame = (title: string, lead: string, body: React.ReactNode, up: string) => (
    <main className={shell}>
      <div className="max-w-2xl space-y-8">
        <div className="space-y-4">
          <p className="kicker">{t("kicker", { place })}</p>
          <h1 className="headline text-4xl sm:text-5xl">{title}</h1>
          <p className="text-lg text-fg-secondary">{lead}</p>
        </div>
        {body}
        <p className="text-sm">
          <Link href={up} className="text-fg-secondary underline">
            {t(up === back ? "add.back" : "add.otherWay")}
          </Link>
        </p>
      </div>
    </main>
  );

  if (!isAuthor) {
    return frame(t("add.title"), t("add.notYours"), null, back);
  }

  if (!way) {
    const ways: { way: Way; href: string }[] = [
      { way: "existing", href: `${here}?way=existing` },
      { way: "elsewhere", href: `${here}?way=elsewhere` },
      ...(templates.length > 0 ? [{ way: "template" as const, href: `${here}?way=template` }] : []),
      ...(blank ? [{ way: "new" as const, href: starts(blank.actId) }] : []),
    ];
    return frame(
      t("add.title"),
      t("add.lead", { place }),
      <>
        <ul className={list} data-ways>
          {ways.map(({ way: w, href }) => (
            <li key={w}>
              <Link href={href} className={row} data-way={w}>
                <span className="block text-lg font-medium text-fg-primary">
                  {t(`add.ways.${w}.title`, { place })}
                </span>
                <span className="mt-1 block text-sm text-fg-secondary">
                  {t(`add.ways.${w}.line`, { place })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </>,
      back,
    );
  }

  if (way === "template" || way === "new") {
    return frame(
      t("add.ways.template.title", { place }),
      t("add.templateLead"),
      <ul className={list} data-templates>
        {templates.map(({ text, actId }) => (
          <li key={actId}>
            <Link href={starts(actId)} className={row}>
              <span className="block text-lg font-medium text-fg-primary">{text.title}</span>
              <span className="mt-1 block text-sm text-fg-secondary">
                {textIn(text.summary, locale)}
              </span>
              <span className="mt-2 block text-sm text-fg-tertiary">
                {t("add.templateRow", {
                  provisions: text.provisions.length,
                  choices: findChoices(
                    text.provisions.map((p) => ({ id: p.path, heading: p.heading, text: p.text })),
                  ).length,
                })}
              </span>
              <span className="mt-1 block text-sm text-fg-tertiary">
                {textIn(text.author, locale)} {textIn(text.funding, locale)}
              </span>
            </Link>
          </li>
        ))}
      </ul>,
      here,
    );
  }

  const acts: StartingAct[] =
    way === "existing"
      ? await startingActs(db, { of: programme.authority, title: q })
      : q
        ? await startingActs(db, { notOf: programme.authority, title: q })
        : [];
  const hrefOf = (act: StartingAct) =>
    way === "existing" ? `/law/${act.id}/amend?programme=${programme.id}` : starts(act.id);
  const searched = way === "existing" || q.length > 0;
  return frame(
    t(`add.ways.${way}.title`, { place }),
    t(`add.${way}Lead`, { place }),
    <>
      <form
        action={getPathname({ href: here, locale })}
        method="get"
        role="search"
        className="space-y-3"
      >
        <input type="hidden" name="way" value={way} />
        <label htmlFor="act-q" className="block font-medium text-fg-primary">
          {t("add.searchLabel")}
        </label>
        <input
          id="act-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder={t(`add.${way}Placeholder`)}
          className="field"
          autoComplete="off"
        />
        <button type="submit" className="btn-secondary min-h-12 w-full sm:w-auto">
          {t("add.searchButton")}
        </button>
      </form>
      {searched && acts.length === 0 && (
        <p className="text-fg-secondary" role="status">
          {q ? t("add.noneFound", { q }) : t("add.noneHeld", { place })}
        </p>
      )}
      {acts.length > 0 && (
        <ul className={list} data-acts>
          {acts.slice(0, STARTING_ACTS_SHOWN).map((act) => (
            <li key={act.id}>
              <Link href={hrefOf(act)} className={row}>
                <span className="block font-medium text-fg-primary">
                  {act.title ?? act.systematicNumber ?? act.id}
                </span>
                <span className="mt-1 block text-sm text-fg-tertiary">
                  {[authorityName(names, act.authority), act.systematicNumber]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {acts.length > STARTING_ACTS_SHOWN && (
        <p className="text-sm text-fg-tertiary">{t("add.more", { shown: STARTING_ACTS_SHOWN })}</p>
      )}
    </>,
    here,
  );
}
