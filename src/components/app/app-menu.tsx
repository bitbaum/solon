"use client";

import { useTranslations } from "next-intl";
import AuthControl from "@/components/ui/auth-control";
import LanguageSwitcher from "@/components/site/language-switcher";
import ThemeToggle from "@/components/theme/theme-toggle";
import { Link } from "@/i18n/navigation";
import type { StartPlace } from "@/lib/government/start";
import { CONTACT_EMAIL } from "@/lib/site-config";
import { useHomePlace } from "./home-place";
import { install, useInstall } from "./install";

const ROW =
  "flex min-h-14 w-full items-center justify-between gap-4 text-left text-lg text-fg-primary";

/** What is the reader's own on the page behind "More": where they live, their account, how Solon looks. */
export default function AppMenu({
  towns,
  authEnabled,
}: {
  towns: readonly StartPlace[];
  authEnabled: boolean;
}) {
  const t = useTranslations("Nav");
  const home = useHomePlace(towns);
  const offer = useInstall();
  return (
    <div className="space-y-8">
      {authEnabled && <AuthControl compact />}
      <div className="divide-y divide-subtle border-y border-subtle">
        <Link href="/#where" className={ROW}>
          {t("live")}
          <span className="truncate text-base text-fg-secondary">
            {home?.name ?? t("choose")} ›
          </span>
        </Link>
        {offer === "press" && (
          <button type="button" className={ROW} onClick={() => void install()}>
            {t("install")} <span aria-hidden="true">›</span>
          </button>
        )}
        {offer === "by-hand" && (
          <p className="py-4 text-lg text-fg-primary">
            {t("install")}
            <span className="mt-1 block text-base text-fg-secondary">{t("installByHand")}</span>
          </p>
        )}
        <button
          type="button"
          className={ROW}
          onClick={() => {
            const { Loki } = window as { Loki?: { open?: () => void } };
            if (Loki?.open) Loki.open();
            else window.location.href = `mailto:${CONTACT_EMAIL}`;
          }}
        >
          {t("feedback")} <span aria-hidden="true">›</span>
        </button>
        <div className={ROW}>
          {t("theme")}
          <ThemeToggle
            labels={{
              button: t("theme"),
              light: t("themeLight"),
              dark: t("themeDark"),
              system: t("themeSystem"),
            }}
          />
        </div>
      </div>
      <LanguageSwitcher list />
    </div>
  );
}
