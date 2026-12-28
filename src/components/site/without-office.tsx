import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { WithoutCard } from "@/lib/government/start";

/** What people do among themselves, with nobody's leave. */
export default function WithoutOffice({ cards }: { cards: readonly WithoutCard[] }) {
  const t = useTranslations("Start.without");
  return (
    <section aria-labelledby="without-office" className="band py-section">
      <div className="section-shell">
        <h2
          id="without-office"
          className="headline-caps max-w-3xl text-4xl text-fg-primary sm:text-5xl lg:text-6xl"
        >
          {t("title")}
        </h2>
        <ul
          className={`mt-12 grid gap-px overflow-hidden rounded-surface border border-default bg-surface-raised sm:grid-cols-2 ${cards.length % 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
        >
          {cards.map(({ key, href }) => (
            <li key={key}>
              <Link
                href={href}
                className="group flex h-full min-h-40 flex-col gap-3 bg-surface-base p-6 hover:bg-surface-page sm:p-8"
              >
                <span className="headline text-2xl text-fg-primary">{t(`${key}.title`)}</span>
                <span className="text-base text-fg-secondary">{t(`${key}.body`)}</span>
                <span
                  aria-hidden="true"
                  className="mt-auto pt-2 text-xl transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
