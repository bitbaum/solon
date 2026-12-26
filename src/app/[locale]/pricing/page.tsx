import SupportSolon from "@/components/site/support-solon";
import { use } from "react";
import { formatMoney } from "@bitbaum/paykit/plans";
import type { PlanCard, PlanTableLabels } from "@bitbaum/sitekit/react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PricingPlans } from "@/components/pricing/pricing-plans";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { TIERS } from "@/lib/config/plans";
import { HIRE_HREF } from "@/lib/site-config";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Pricing",
  });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

/** How many lines say what is in each tier (messages `Pricing.tiers.<id>.features`). */
const FEATURES = { free: 4, plus: 3, pro: 4, organization: 4 } as const;

/**
 * For someone deciding whether Solon is worth paying for, and for us to learn
 * who would. What they need: what stays free, what each paid tier adds and
 * costs, and that nothing is on sale yet. One action per card: use it, or
 * leave an address to be told when it opens.
 */
export default function PricingPage({ params }: Params) {
  const locale = toLocale(use(params).locale);
  setRequestLocale(locale);
  const t = useTranslations("Pricing");
  const links = useTranslations("Site.links");

  const plans: PlanCard[] = TIERS.map((tier) => {
    const waiting = tier.access === "waitlist";
    return {
      id: tier.id,
      name: t(`tiers.${tier.id}.name`),
      tagline: t(`tiers.${tier.id}.tagline`),
      price: tier.price ? formatMoney(tier.price, locale) : t("byAgreement"),
      per: tier.id === "organization" ? t("perOrganization") : t("perMonth"),
      ...(waiting ? { badge: t("planned"), note: t("notOnSale") } : {}),
      features: Array.from({ length: FEATURES[tier.id] }, (_, i) =>
        // The line's number is counted, so the key is built: FEATURES says how many there are.
        t(`tiers.${tier.id}.features.${i + 1}` as Parameters<typeof t>[0], {
          answers: tier.strongAnswers ?? 0,
        }),
      ),
      action: waiting
        ? { kind: "waitlist", label: t("joinWaitlist") }
        : { kind: "link", href: `/${locale}${tier.href ?? "/"}`, label: t("tiers.free.action") },
    };
  });
  const labels: PlanTableLabels = {
    email: t("form.email"),
    emailPlaceholder: t("form.emailPlaceholder"),
    join: t("form.join"),
    joining: t("form.joining"),
    joined: t("form.joined"),
    already: t("form.already"),
    failed: t("form.failed"),
    invalid: t("form.invalid"),
    privacy: t("form.privacy"),
    cancel: t("form.cancel"),
  };

  return (
    <main>
      <section className="section-shell py-section">
        <div className="max-w-3xl">
          <div className="kicker">{t("kicker")}</div>
          <h1 className="headline-caps mt-5 text-3xl sm:text-5xl lg:text-6xl">{t("title")}</h1>
          <p className="mt-7 max-w-2xl text-lg text-fg-primary">{t("lede")}</p>
        </div>
        <div className="solon-plans mt-12">
          <PricingPlans plans={plans} labels={labels} label={t("kicker")} />
        </div>
      </section>

      <section className="border-t border-subtle band py-section">
        <div className="section-shell grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-12 md:grid-cols-3">
          {(["free", "waitlist", "larger"] as const).map((item) => (
            <div key={item} className="min-w-0 border-t border-strong pt-6">
              <h2 className="text-2xl font-semibold text-fg-primary">{t(`notes.${item}.title`)}</h2>
              <p className="mt-3 text-fg-secondary">{t(`notes.${item}.body`)}</p>
              {item === "waitlist" && (
                <Link href="/roadmap#goal-paid-plans" className="mt-4 inline-block underline">
                  {links("roadmap")}
                </Link>
              )}
              {item === "larger" && (
                <Link href={HIRE_HREF} className="mt-4 inline-block underline">
                  {t("notes.larger.link")}
                </Link>
              )}
            </div>
          ))}
        </div>
        <div className="section-shell mt-12">
          <SupportSolon />
        </div>
      </section>
    </main>
  );
}
