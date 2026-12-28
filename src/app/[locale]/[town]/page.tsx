import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import GovernmentFinder from "@/components/government/government-finder";
import BothSides, { MatterButtons, sideNames } from "@/components/places/both-sides";
import PlaceHero from "@/components/places/place-hero";
import ShareButton from "@/components/places/share-button";
import FullBleed from "@/components/site/full-bleed";
import StartTiles from "@/components/site/start-tiles";
import WithoutOffice from "@/components/site/without-office";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { servingByKey } from "@/lib/config/places/serving";
import { townHref, townOf, TOWNS } from "@/lib/config/places/towns";
import { textIn } from "@/lib/config/services/types";
import { PHOTOS } from "@/lib/content/photos";
import { governmentOf, placePath } from "@/lib/government/governments";
import { tilesFor, withoutOffice } from "@/lib/government/start";
import { placeHref } from "@/lib/places/place-href";
import { placePhoto } from "@/lib/places/place-photo";

type Params = Promise<{ locale: string; town: string }>;

export const generateStaticParams = () => TOWNS.map((t) => ({ town: t.slug }));

/** The town at this address, with its government or with everyone who claims it. */
function townAt(slug: string, locale: string) {
  const town = townOf(slug);
  if (!town) return null;
  if ("serving" in town) {
    const serving = servingByKey(town.serving);
    return serving && { town, government: null, serving, name: textIn(town.name, locale) };
  }
  const government = governmentOf(town.government);
  return government && { town, government, serving: null, name: textIn(government.place, locale) };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: asked, town: slug } = await params;
  const locale = toLocale(asked);
  const at = townAt(slug, locale);
  if (!at) return {};
  const [t, tp] = await Promise.all([
    getTranslations({ locale, namespace: "Front" }),
    getTranslations({ locale, namespace: "Places" }),
  ]);
  return {
    title: `${at.name}: ${tp("need")}`,
    description: at.serving
      ? tp("serving.lead", { sides: sideNames(at.serving, locale) })
      : t("doors.get.body"),
  };
}

/**
 * A town's landing at a short address. The same as every place's own page has
 * at its top; below it, instead of the record, what works without an office
 * and the way to change a rule. A town two authorities claim stands under
 * neither: what each offers is beside the other.
 */
export default async function TownPage({ params }: { params: Params }) {
  const { locale: asked, town: slug } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const at = townAt(slug, locale);
  // Any other word: the same page as every address nobody uses.
  if (!at) notFound();
  const { town, government, serving, name } = at;
  const [t, tp] = await Promise.all([
    getTranslations({ locale, namespace: "Start" }),
    getTranslations({ locale, namespace: "Places" }),
  ]);
  const photo = placePhoto(town.photo);
  return (
    <main data-town={town.slug}>
      <PlaceHero
        photo={photo}
        trail={null}
        share={<ShareButton title={name} />}
        kicker={
          serving
            ? tp("serving.kicker", { sides: sideNames(serving, locale) })
            : textIn(government.hint, locale)
        }
        title={name}
        facts={[]}
        credit={
          photo ? tp("photoCredit", { author: photo.author, license: photo.license }) : undefined
        }
        ask={{
          title: tp("need"),
          box: (
            <GovernmentFinder
              onPhoto
              about={government ? placePath(government) : townHref(town)}
              examples={false}
            />
          ),
          buttons: serving ? (
            <MatterButtons serving={serving} t={tp} />
          ) : (
            <StartTiles tiles={tilesFor(government)} more={placePath(government)} />
          ),
        }}
      />

      {serving && (
        <div className="section-shell py-section">
          <BothSides serving={serving} locale={locale} t={tp} />
        </div>
      )}

      <WithoutOffice cards={withoutOffice(government)} />

      <FullBleed photo={PHOTOS.landsgemeinde} position="center 65%" daylight>
        <div className="max-w-3xl">
          <h2 className="headline-caps text-4xl sm:text-5xl lg:text-6xl">{t("rule.title")}</h2>
          <p className="mt-6 max-w-xl text-lg text-fg-primary">{t("rule.body")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href={
                government ? { pathname: "/change", query: { in: government.path } } : "/change"
              }
              className="btn-frame-accent"
            >
              {t("rule.change")}
            </Link>
            {government ? (
              <Link href={placeHref(government.path)} className="btn-frame">
                {t("record", { place: name })}
              </Link>
            ) : (
              <Link href="/law" className="btn-frame">
                {t("rule.find")}
              </Link>
            )}
          </div>
        </div>
      </FullBleed>
    </main>
  );
}
