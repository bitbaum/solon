import type { Locale } from "@/i18n/routing";
import { brand } from "@/lib/brand/brand";
import { localized } from "@/lib/places/place-view";
import type { Coverage, Office } from "@/lib/statistics/gaps";
import type { StatisticsTranslator } from "./shared";

/** An office's own channels, as its page names them. */
export function OfficeContacts({ office, t }: { office: Office; t: StatisticsTranslator }) {
  const link = "inline-flex min-h-11 items-center underline wrap-anywhere";
  return (
    <div className="text-sm text-fg-secondary">
      <p className="font-medium text-fg-primary">{t("gaps.officeTitle")}</p>
      <p>{office.name}</p>
      <ul className="flex flex-wrap items-center gap-x-4">
        {office.contacts.map((c) => (
          <li key={`${c.kind} ${c.value}`}>
            {c.kind === "email" ? (
              <a href={`mailto:${c.value}`} className={link}>
                {c.value}
              </a>
            ) : c.kind === "phone" ? (
              <a href={`tel:${c.value.replace(/[^+\d]/g, "")}`} className={link}>
                {c.value}
              </a>
            ) : c.kind === "page" ? (
              <a href={c.value} className={link} rel="noopener">
                {t("gaps.officePage")}
              </a>
            ) : (
              c.value
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** How a missing measure could be collected, marked as Solon's proposal, and the office to ask. */
export default function GapProposal({
  line,
  office,
  locale,
  t,
}: {
  line: Coverage;
  office: Office | undefined;
  locale: Locale;
  t: StatisticsTranslator;
}) {
  if (!line.proposal && !office) return null;
  return (
    <div className="space-y-3 border-t border-subtle pt-3">
      {line.proposal && (
        <div className="space-y-1 text-sm text-fg-secondary">
          <p className="font-medium text-fg-primary">{t("gaps.proposalTitle")}</p>
          <p>{localized(line.proposal.collect, locale)}</p>
          {line.proposal.accompany.length > 0 && (
            <>
              <p>{t("gaps.proposalWith")}</p>
              <ul className="list-disc pl-5">
                {line.proposal.accompany.map((a, i) => (
                  <li key={i}>{localized(a, locale)}</li>
                ))}
              </ul>
            </>
          )}
          <p className="text-xs text-fg-tertiary">{t("gaps.proposalBy", { brand: brand.name })}</p>
        </div>
      )}
      {office && <OfficeContacts office={office} t={t} />}
    </div>
  );
}
