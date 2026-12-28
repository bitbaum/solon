import { useTranslations } from "next-intl";
import type { Kind } from "@/lib/certificates/store";

/** What every certificate says of itself: not the state's, and what the law wants besides. */
export function NotTheState({ law }: { law: Kind["law"] }) {
  const t = useTranslations("Certificates");
  return (
    <div
      role="note"
      className="space-y-1 rounded-surface border border-default bg-surface-base p-5"
    >
      <p className="text-lg font-semibold text-fg-primary">{t("notState")}</p>
      <p className="text-base text-fg-primary">{t(`law.${law}`)}</p>
    </div>
  );
}

/** Who checks, and whether anybody confirmed who that is. */
export function WhoChecks({ by }: { by: Kind["by"] }) {
  const t = useTranslations("Certificates");
  return (
    <>
      <span className="block [overflow-wrap:anywhere]">{by.name}</span>
      <span className="block text-base text-fg-secondary">
        {by.domain ? t("whoConfirmed", { domain: by.domain }) : t("whoUnknown")}
      </span>
    </>
  );
}

export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-4">
      <dt className="text-base text-fg-secondary">{label}</dt>
      <dd className="text-lg text-fg-primary">{children}</dd>
    </div>
  );
}
export const FACTS = "divide-y divide-subtle border-y border-subtle";
export function Asks({ asks }: { asks: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {asks.map((a) => (
        <li key={a} className="[overflow-wrap:anywhere]">
          {a}
        </li>
      ))}
    </ul>
  );
}
