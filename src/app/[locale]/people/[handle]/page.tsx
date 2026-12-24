import { cache } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { moderate } from "@/lib/people/actions";
import AmendmentList from "@/components/law/amendment-list";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { editorFor } from "@/lib/blog/editors";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { loadPerson } from "@/lib/people/store";
import LawLayers from "@/components/places/law-layers";
import { loadPlaceLayers } from "@/lib/places/place-brief";
import { placeHref } from "@/lib/places/place-href";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; handle: string }>;

const load = cache((handle: string, locale: string) =>
  loadPerson(db, placesConfig, handle, locale),
);

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, handle } = await params;
  const person = await load(handle, toLocale(locale)).catch(() => null);
  // Not for search engines: a profile is found on Solon, where its proposals and its place are.
  return {
    title: person && !person.hidden ? person.name : undefined,
    robots: { index: false },
  };
}

/** One name's public page: what it says, the places it shows, what it proposed and supports. */
export default async function PersonPage({ params }: { params: Params }) {
  const { locale: raw, handle } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const person = await load(handle, locale);
  const editor = person ? await editorFor() : null;
  if (!person || (person.hidden && !editor)) notFound();
  const t = await getTranslations({ locale, namespace: "Profiles.person" });
  const h2 = "headline text-2xl text-fg-primary";
  const homes = person.places.filter((p) => p.kind === "live");
  const today = new Date().toISOString().slice(0, 10);
  const over = new Map(
    await Promise.all(
      homes.map(
        async (p) =>
          [p.path, await loadPlaceLayers(db, placesConfig, p.path, today, locale)] as const,
      ),
    ),
  );
  const follows = person.places.filter((p) => p.kind === "follow");
  const report = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`/people/${person.handle}`)}`;

  return (
    <PageLayout title={person.name} kicker={t("kicker")}>
      <div className="max-w-3xl space-y-10">
        {person.bio && (
          <p className="whitespace-pre-line text-lg text-fg-secondary [overflow-wrap:anywhere]">
            {person.bio}
          </p>
        )}
        {[
          { key: "lives", places: homes },
          { key: "follows", places: follows },
        ].map(
          ({ key, places }) =>
            places.length > 0 && (
              <section key={key} className="space-y-3">
                <h2 className={h2}>{t(key as "lives" | "follows")}</h2>
                <ul className="divide-y divide-subtle border-y border-subtle">
                  {places.map((p) => (
                    <li key={p.path}>
                      <Link
                        href={placeHref(p.path)}
                        className="flex min-h-11 items-center py-3 font-medium text-fg-primary hover:underline"
                      >
                        {p.name}
                      </Link>
                      {over.has(p.path) && (
                        <div className="pb-4 pl-4">
                          <LawLayers layers={over.get(p.path)!} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}
        <section className="space-y-3">
          <h2 className={h2}>{t("proposed")}</h2>
          <AmendmentList amendments={person.proposed} empty={t("noProposed")} />
        </section>
        <section className="space-y-3">
          <h2 className={h2}>{t("supports")}</h2>
          <AmendmentList amendments={person.supports} empty={t("noSupports")} />
        </section>
        <p className="text-sm text-fg-tertiary">
          {t("chosen")}{" "}
          <a href={report} className="underline">
            {t("report")}
          </a>
        </p>
        {editor && (
          <form action={moderate}>
            <input type="hidden" name="handle" value={person.handle} />
            <input type="hidden" name="hidden" value={person.hidden ? "0" : "1"} />
            <button type="submit" className="btn-secondary min-h-11">
              {person.hidden ? "Put this profile back" : "Take this profile off the site"}
            </button>
          </form>
        )}
      </div>
    </PageLayout>
  );
}
