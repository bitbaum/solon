import { useTranslations } from "next-intl";
import { SiteFooter } from "@bitbaum/sitekit/react";
import Logo from "./logo";
import { SiteLink } from "./site-link";
import SupportSolon from "@/components/site/support-solon";
import { ECOSYSTEM_PILLARS, SOLON_GITHUB_URL } from "@/lib/config/ecosystem";
import { CONTACT_EMAIL, SITE_SECTIONS } from "@/lib/site-config";
import { brand } from "@/lib/brand/brand";

/**
 * The whole site, one scroll away: sitekit's footer (`@bitbaum/sitekit`
 * SiteFooter) with every group of SITE_SECTIONS, the same list the menu and
 * the Find palette use, so a page removed there cannot linger here. The mark,
 * the contact address and support sit in the brand's column; the sibling
 * products and the source code in the last line.
 */
export default function Footer() {
  const siblings = ECOSYSTEM_PILLARS.filter((p) => p.key !== "solon");
  const t = useTranslations("Footer");
  const site = useTranslations("Site");

  return (
    <div className="solon-chrome solon-footer">
      <SiteFooter
        appearance="application"
        chrome={{ name: brand.name, tagline: t("tagline"), footerNote: t("tagline") }}
        brand={<Logo size="sm" />}
        brandColumn
        footerColumns={5}
        brandExtra={
          <>
            <a href={`mailto:${CONTACT_EMAIL}`} className="solon-footer-mail">
              {CONTACT_EMAIL}
            </a>
            <div className="mt-8">
              <SupportSolon variant="footer" />
            </div>
          </>
        }
        Link={SiteLink}
        groups={SITE_SECTIONS.map((section) => ({
          label: site(`sections.${section.key}`),
          links: section.children.map((link) => ({
            href: link.href,
            label: site(`links.${link.key}`),
          })),
        }))}
        extra={
          <span className="solon-footer-extra">
            {siblings.map((p) => (
              <a key={p.key} href={p.url} target="_blank" rel="noopener noreferrer">
                {p.name} — {p.role}
              </a>
            ))}
            <a href={SOLON_GITHUB_URL} target="_blank" rel="noopener noreferrer">
              {t("sourceCode")}
            </a>
          </span>
        }
      />
    </div>
  );
}
