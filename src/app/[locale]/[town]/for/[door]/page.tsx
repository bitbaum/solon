import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageLayout from "@/components/ui/page-layout";
import WantRows from "@/components/wants/want-rows";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { townHref, townOf, TOWNS } from "@/lib/config/places/towns";
import { DOORS, isDoor } from "@/lib/config/services/doors";
import { textIn } from "@/lib/config/services/types";
import { governmentOf } from "@/lib/government/governments";
import { dangerLine } from "@/lib/government/help";
import { wantViews } from "@/lib/wants/view";

type Params = Promise<{ locale: string; town: string; door: string }>;

export const generateStaticParams = () =>
  TOWNS.flatMap((t) => DOORS.map((door) => ({ town: t.slug, door })));

function at(slug: string, door: string, locale: string) {
  const town = townOf(slug);
  if (!town || !isDoor(door)) return null;
  const government = "government" in town ? governmentOf(town.government) : null;
  const name = "name" in town ? town.name : government?.place;
  return name ? { town, door, government, name: textIn(name, locale) } : null;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: asked, town, door } = await params;
  const locale = toLocale(asked);
  const found = at(town, door, locale);
  if (!found) return {};
  const t = await getTranslations({ locale, namespace: "Wants" });
  return { title: `${t(`doors.${found.door}`)}: ${found.name}`, description: t("lead") };
}

/** Behind one of the six doors of a town: the same questions in every town, this town's answers. */
export default async function DoorPage({ params }: { params: Params }) {
  const { locale: asked, town: slug, door: said } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const found = at(slug, said, locale);
  if (!found) notFound();
  const { town, door, government, name } = found;
  const t = await getTranslations({ locale, namespace: "Wants" });
  const danger = government && door === "help" ? dangerLine(government, "safety", locale) : null;
  return (
    <PageLayout kicker={name} title={t(`doors.${door}`)} description={t("lead")}>
      <div className="max-w-2xl space-y-6">
        {"serving" in town && (
          <p className="text-fg-primary">
            {t("careful")}{" "}
            <Link href={townHref(town)} className="underline underline-offset-4">
              {name}
            </Link>
          </p>
        )}
        {danger && government && (
          <a
            href={`tel:${government.help.police}`}
            className="btn-primary min-h-14 w-full text-lg"
            data-danger
          >
            {danger}
          </a>
        )}
        <WantRows town={town.slug} wants={wantViews(town, door, locale)} />
        <p className="text-sm text-fg-secondary">{t("kept")}</p>
      </div>
    </PageLayout>
  );
}
