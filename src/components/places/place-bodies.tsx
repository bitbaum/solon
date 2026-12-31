import type { useTranslations } from "next-intl";
import { bodyName, type BodyLink, type PlaceBody } from "@/lib/config/bodies";
import { brand } from "@/lib/brand/brand";
import { CONTACT_EMAIL } from "@/lib/site-config";

export type BodiesTranslator = ReturnType<typeof useTranslations<"Bodies">>;

const link =
  "inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 [overflow-wrap:anywhere]";

/** The host a reader will land on, without the `www.` nobody says. */
const hostOf = (url: string) => new URL(url).host.replace(/^www\./, "");

const datesOf = (bodies: readonly PlaceBody[]) =>
  [
    ...new Set(
      bodies.flatMap((b) =>
        [b.website, b.members, b.publishes].flatMap((l?: BodyLink) => (l ? [l.readOn] : [])),
      ),
    ),
  ].sort();

/**
 * Who decides in a place: its bodies, one row each and every row the same:
 * what kind it is, what it calls itself, its website, the page where it lists
 * its own members, and where it publishes. Used on a place's page and on its
 * law page, so a body looks the same wherever it is read. Facts:
 * src/lib/config/bodies; design: docs/design/2026-12-bodies.md.
 *
 * It lists no people and says so. A place with no body recorded renders
 * nothing, unless `sayWhenNone`: then one line says so and gives the way to
 * add one.
 */
export default function PlaceBodies({
  place,
  bodies,
  locale,
  t,
  sayWhenNone = false,
}: {
  place: string;
  bodies: readonly PlaceBody[];
  locale: string;
  t: BodiesTranslator;
  sayWhenNone?: boolean;
}) {
  if (bodies.length === 0 && !sayWhenNone) return null;
  const dates = datesOf(bodies);
  const first = dates[0];
  const last = dates.at(-1);
  return (
    <section aria-labelledby="place-bodies" data-place-bodies className="space-y-4">
      <h2 id="place-bodies" className="headline scroll-mt-24 text-2xl text-fg-primary">
        {t("title")}
      </h2>
      {bodies.length === 0 ? (
        <div data-place-bodies-none className="space-y-2">
          <p className="text-fg-secondary">{t("none", { place, brand: brand.name })}</p>
          <p className="text-sm text-fg-secondary">{t("noneForward")}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${link} text-sm`}>
            {CONTACT_EMAIL}
          </a>
        </div>
      ) : (
        <>
          <p className="text-sm text-fg-secondary">{t("lead", { place })}</p>
          <ul className="divide-y divide-subtle border-y border-subtle">
            {bodies.map((body) => {
              const name = bodyName(body, locale);
              return (
                <li key={body.key} data-body={body.key} className="min-w-0 py-4">
                  <p className="kicker text-fg-tertiary">{t(`kind.${body.kind}`)}</p>
                  <p lang={name.lang} className="mt-1 font-semibold text-fg-primary">
                    {name.own}
                  </p>
                  {name.gloss && <p className="text-sm text-fg-secondary">{name.gloss}</p>}
                  <ul className="mt-1 flex flex-col text-sm sm:flex-row sm:flex-wrap sm:gap-x-6">
                    <li>
                      <a
                        href={body.website.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={link}
                        data-body-link="website"
                      >
                        {t("website", { host: hostOf(body.website.url) })} ↗
                      </a>
                    </li>
                    {body.members && (
                      <li>
                        <a
                          href={body.members.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={link}
                          data-body-link="members"
                        >
                          {t("members")} ↗
                        </a>
                      </li>
                    )}
                    {body.publishes && (
                      <li>
                        <a
                          href={body.publishes.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={link}
                          data-body-link="publishes"
                        >
                          {t("publishes")} ↗
                        </a>
                      </li>
                    )}
                  </ul>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-fg-tertiary">
            {t("own", { brand: brand.name })}{" "}
            {first && last && first !== last
              ? t("readBetween", { from: first, to: last })
              : first && t("read", { date: first })}
          </p>
        </>
      )}
    </section>
  );
}
