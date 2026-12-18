import { useTranslations } from "next-intl";
import { SiteFooter } from "@bitbaum/sitekit/react";
import { SiteLink } from "./site-link";
import { ECOSYSTEM_PILLARS, SOLON_GITHUB_URL } from "@/lib/config/ecosystem";
import { CONTACT_EMAIL, SITE_SECTIONS, SUPPORT_HREF } from "@/lib/site-config";

/**
 * The whole site, one scroll away: sitekit's footer (`@bitbaum/sitekit`
 * SiteFooter) with every group of SITE_SECTIONS, the same list the menu and
 * the Find palette use, so a page removed there cannot linger here. The
 * contact address, support and the sibling products sit in its last line.
 */
export default function Footer() {
  const siblings = ECOSYSTEM_PILLARS.filter((p) => p.key !== "solon");
  const t = useTranslations("Footer");
  const site = useTranslations("Site");
  const support = useTranslations("Support");

  return (
    <div className="solon-chrome solon-footer">
      <SiteFooter
        appearance="application"
        chrome={{
          name: "Solon",
          tagline: t("tagline"),
          footerNote: `${t("tagline")} ${support("footer")}`,
        }}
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
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={SUPPORT_HREF} target="_blank" rel="noopener noreferrer">
              {support("button")}
            </a>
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
