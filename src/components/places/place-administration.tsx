import { textIn, type PlaceAdministration } from "@/lib/config/services";
import type { PlacesTranslator } from "./translator";

/**
 * Who runs a place: its departments, who heads each, and the offices under
 * it, each linked to its own page. The start of the map of every public body
 * by what it does for people. Facts: src/lib/config/services/.
 */
export default function PlaceAdministrationList({
  place,
  admin,
  locale,
  t,
}: {
  place: string;
  admin: PlaceAdministration;
  locale: string;
  t: PlacesTranslator;
}) {
  return (
    <section
      aria-labelledby="place-administration"
      data-place-administration
      className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-administration" className="scroll-mt-24 font-semibold text-fg-primary">
        {t("administration.title", { place })}
      </h2>
      <p className="mt-1 text-sm text-fg-secondary">{t("administration.lead")}</p>
      <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
        {admin.departments.map((d) => (
          <li key={d.id} className="min-w-0" data-department={d.id}>
            <details className="group py-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block font-semibold text-fg-primary">{d.name}</span>
                  <span className="block text-sm text-fg-secondary">
                    {textIn(d.summary, locale)}
                  </span>
                </span>
                <span aria-hidden="true" className="text-fg-tertiary group-open:rotate-90">
                  →
                </span>
              </summary>
              <div className="mt-2 space-y-2 text-sm">
                {d.head && <p className="text-fg-tertiary">{d.head}</p>}
                {d.units.length > 0 && (
                  <>
                    <p className="text-fg-secondary">
                      {t("administration.offices", { count: d.units.length })}
                    </p>
                    <ul className="flex flex-col gap-1">
                      {d.units.map((u) => (
                        <li key={u.url}>
                          <a
                            href={u.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-fg-primary underline underline-offset-4"
                          >
                            {u.name} ↗
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-semibold text-fg-primary underline underline-offset-4"
                >
                  {d.name} ↗
                </a>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-fg-tertiary">
        {t("administration.source", { date: admin.readOn })}
      </p>
    </section>
  );
}
