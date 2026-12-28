import { Link } from "@/i18n/navigation";
import {
  type Offer,
  type ReadPage,
  type Serving,
  type ServingSide,
} from "@/lib/config/places/serving";
import { textIn } from "@/lib/config/services/types";
import { CONTACT_EMAIL } from "@/lib/site-config";
import type { PlacesTranslator } from "./translator";

/** The sides by their name in the reader's language: nobody is first for being who they are. */
export const sidesInOrder = (serving: Serving, locale: string): ServingSide[] =>
  [...serving.sides].sort((a, b) =>
    textIn(a.name, locale).localeCompare(textIn(b.name, locale), locale),
  );
export const sideNames = (serving: Serving, locale: string): string =>
  new Intl.ListFormat(locale, { type: "conjunction" }).format(
    sidesInOrder(serving, locale).map((s) => textIn(s.name, locale)),
  );

/** What people come for, as buttons to the answer further down the same page. */
export function MatterButtons({ serving, t }: { serving: Serving; t: PlacesTranslator }) {
  return (
    <ul className="grid gap-2" data-tiles>
      {serving.matters.map((matter) => (
        <li key={matter}>
          <a href={`#matter-${matter}`} className="btn-secondary min-h-12 w-full text-base">
            {t(`serving.matters.${matter}`)}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Sources({ pages }: { pages: readonly ReadPage[] }) {
  return (
    <p className="flex flex-wrap gap-x-4 text-xs text-fg-tertiary">
      {pages.map((p) => (
        <a
          key={p.url}
          href={p.url}
          className="inline-flex min-h-8 items-center underline"
          rel="noopener noreferrer"
        >
          {p.title}
        </a>
      ))}
    </p>
  );
}

function OfferView({
  offer,
  locale,
  t,
}: {
  offer: Offer | undefined;
  locale: string;
  t: PlacesTranslator;
}) {
  if (!offer) return <p className="text-fg-tertiary">{t("serving.unread")}</p>;
  const rows = (["fee", "time", "bring"] as const).flatMap((key) => {
    const text = offer[key];
    return text ? [{ key, text: textIn(text, locale) }] : [];
  });
  return (
    <div className="space-y-3">
      <p className="text-fg-primary">{textIn(offer.how, locale)}</p>
      {rows.length > 0 && (
        <dl className="space-y-2 text-sm">
          {rows.map(({ key, text }) => (
            <div key={key} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
              <dt className="text-fg-tertiary">{t(`serving.${key}`)}</dt>
              <dd className="text-fg-primary">{text}</dd>
            </div>
          ))}
        </dl>
      )}
      <Sources pages={offer.sources} />
    </div>
  );
}

/**
 * Every authority that holds the place to be its own, side by side: what may
 * be punished first, then whom to contact, then the same matters one by one
 * with what each asks for. Nothing here ranks them; a reader can.
 */
export default function BothSides({
  serving,
  locale,
  t,
}: {
  serving: Serving;
  locale: string;
  t: PlacesTranslator;
}) {
  const sides = sidesInOrder(serving, locale);
  const columns =
    "grid gap-px overflow-hidden rounded-surface border border-default bg-surface-raised md:grid-cols-2";
  const cell = "min-w-0 space-y-3 bg-surface-base p-5 sm:p-6";
  const name = (s: ServingSide) => (
    <div className="font-semibold text-fg-primary">{textIn(s.name, locale)}</div>
  );
  return (
    <section aria-labelledby="both-sides" className="space-y-10" data-both-sides={serving.key}>
      <div>
        <h2 id="both-sides" className="headline text-3xl text-fg-primary sm:text-4xl">
          {t("serving.title")}
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-fg-secondary">
          {t("serving.lead", { sides: sideNames(serving, locale) })}
        </p>
      </div>

      <div className="space-y-4 rounded-surface border border-strong p-5 sm:p-6" data-careful>
        <h3 className="headline text-xl text-fg-primary">{t("serving.careful")}</h3>
        <p className="max-w-2xl text-fg-primary">{t("serving.carefulText")}</p>
        <div className="grid gap-6 md:grid-cols-2">
          {sides.map((s) => (
            <div key={s.key} className="min-w-0 space-y-3 text-sm">
              {name(s)}
              {s.risks.map((r) => (
                <div key={r.text.en} className="space-y-1">
                  <p className="text-fg-secondary">{textIn(r.text, locale)}</p>
                  <Sources pages={r.sources} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {serving.matters.map((matter) => (
        <div key={matter} id={`matter-${matter}`} className="scroll-mt-24 space-y-4">
          <h3 className="headline text-2xl text-fg-primary">{t(`serving.matters.${matter}`)}</h3>
          <div className={columns}>
            {sides.map((s) => (
              <div key={s.key} className={cell}>
                {name(s)}
                <OfferView offer={s.offers[matter]} locale={locale} t={t} />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="space-y-4">
        <h3 className="headline text-2xl text-fg-primary">{t("serving.contacts")}</h3>
        <div className={columns}>
          {sides.map((s) => (
            <div key={s.key} className={cell}>
              {name(s)}
              <ul className="space-y-4">
                {s.contacts.map((c) => (
                  <li key={c.name.en}>
                    <div className="text-fg-primary">{textIn(c.name, locale)}</div>
                    <div className="flex flex-wrap gap-x-5 text-sm">
                      {c.phone && (
                        <a
                          href={`tel:${c.phone.replace(/[^+\d]/g, "")}`}
                          className="inline-flex min-h-11 items-center underline"
                        >
                          {c.phone}
                        </a>
                      )}
                      {c.url && (
                        <a
                          href={c.url}
                          className="inline-flex min-h-11 items-center underline"
                          rel="noopener noreferrer"
                        >
                          {new URL(c.url).hostname.replace(/^www\./, "")}
                        </a>
                      )}
                    </div>
                    {c.note && <p className="text-xs text-fg-tertiary">{textIn(c.note, locale)}</p>}
                  </li>
                ))}
              </ul>
              <Link
                href={s.href}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-fg-primary hover:underline"
              >
                {t("serving.place", { side: textIn(s.name, locale) })} →
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 text-sm text-fg-secondary">
        <Link
          href={`/places/contested/${serving.contest}`}
          className="btn-secondary min-h-12 text-base"
        >
          {t("serving.law")}
        </Link>
        <p>
          {t("serving.read", {
            date: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
              new Date(serving.readOn),
            ),
          })}
        </p>
        <p>
          {t.rich("serving.wrong", {
            email: () => (
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                {CONTACT_EMAIL}
              </a>
            ),
          })}
        </p>
      </div>
    </section>
  );
}
