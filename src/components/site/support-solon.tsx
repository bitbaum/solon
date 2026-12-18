import { useTranslations } from "next-intl";
import { SUPPORT_HREF } from "@/lib/site-config";

/**
 * "Support Solon": support runs THROUGH OrangeCat, so Solon holds no wallet address (and no
 * payment processor). The button opens Solon's OrangeCat project at its pay section.
 * The button is secondary: every page that carries this block already has a primary one.
 * The footer says the same in its note, with the button in its last line.
 * TODO: switch to the supportkit in @bitbaum/kits once it is published.
 */
export default function SupportSolon() {
  const t = useTranslations("Support");
  const button = (
    <a
      href={SUPPORT_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-secondary min-h-11"
    >
      {t("button")}
    </a>
  );
  return (
    <aside aria-labelledby="support-solon" className="min-w-0 border-t border-strong pt-6">
      <h2 id="support-solon" className="text-2xl font-semibold text-fg-primary">
        {t("title")}
      </h2>
      <p className="mt-3 max-w-2xl text-fg-secondary">{t("body")}</p>
      <div className="mt-5">{button}</div>
    </aside>
  );
}
