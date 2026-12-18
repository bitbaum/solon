"use client";

import { getImageProps } from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SiteMasthead, type SiteNavLinkGroup } from "@bitbaum/sitekit/react";
import Logo from "./logo";
import AuthControl from "./auth-control";
import { SiteLink, sitePath } from "./site-link";
import { Link, usePathname } from "@/i18n/navigation";
import FindPalette from "@/components/site/find-palette";
import LanguageSwitcher from "@/components/site/language-switcher";
import ThemeToggle from "@/components/theme/theme-toggle";
import { PHOTOS } from "@/lib/content/photos";
import type { FindEntry } from "@/lib/site/find-index";
import { HIRE_HREF, NAV_GROUPS, isHeaderOverPhoto } from "@/lib/site-config";

/** The width the featured photograph is drawn at (the panel's last column). */
const FEATURE_WIDTH = 576;

/**
 * The header: sitekit's masthead (`@bitbaum/sitekit` SiteMasthead, section
 * panels) with Solon's mark, its sections and its controls. How the header
 * behaves is the package's: one panel per section on a wide screen (the
 * section's name and blurb, its pages with one line each, a featured page with
 * its photograph), opening on click and closing on Escape, a click outside or
 * a navigation; at 1100px and below, the one grouped menu. This file only says
 * what goes in it (NAV_GROUPS in site-config.ts).
 *
 * What stays here is the one thing a masthead does not know about a page: it
 * may open on a photograph (FullBleed `under`). Until the reader scrolls, or a
 * panel or the menu opens, the masthead is transparent over it; over a
 * photograph that stays dark in both themes it wears the dark theme too
 * (HEADER_OVER_PHOTO_ROUTES). That is a class on a `display: contents`
 * wrapper, styled in globals.css (`.solon-chrome`), not a second header.
 */
export default function Navigation({
  authEnabled = false,
  findEntries = [],
}: {
  authEnabled?: boolean;
  /** What the Find palette can open without a request (src/lib/site/find-index.ts). */
  findEntries?: readonly FindEntry[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const site = useTranslations("Site");
  const alt = useTranslations("Photos");
  const footer = useTranslations("Footer");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const groups: SiteNavLinkGroup[] = NAV_GROUPS.map((group) => {
    const feature = group.feature;
    const photo = feature ? PHOTOS[feature.photo].image : null;
    return {
      label: site(`sections.${group.key}`),
      items: group.children.map((link) => ({
        path: sitePath(link.href),
        label: site(`links.${link.key}`),
        description: site(`desc.${link.key}`),
      })),
      ...(group.panel && {
        href: group.href,
        blurb: site(`sectionDesc.${group.key}`),
        covers: [...new Set(group.children.map((l) => sitePath(l.href).split("/")[0]))],
      }),
      ...(feature &&
        photo && {
          featured: {
            href: feature.href,
            label: site(`links.${feature.link}`),
            image: {
              // The optimised file at the width the panel draws, not the original.
              src: getImageProps({
                src: photo,
                alt: "",
                width: FEATURE_WIDTH,
                height: Math.round((FEATURE_WIDTH * photo.height) / photo.width),
              }).props.src,
              alt: alt(feature.photo),
            },
          },
        }),
    };
  });

  const themeLabels = {
    button: t("theme"),
    light: t("themeLight"),
    dark: t("themeDark"),
    system: t("themeSystem"),
  };

  // sitekit renders `actions` twice: in the row, and at the foot of the
  // narrow menu. Each control says which it is (`.solon-act-*`, globals.css):
  // on a phone the row keeps Sign in and Find, and the menu holds Hire, the
  // languages and the theme.
  const actions = (
    <>
      <span className="solon-act-find">
        <FindPalette entries={findEntries}>
          <svg viewBox="0 0 24 24" className="solon-find-icon" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" />
            <path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="solon-find-label">{t("find")}</span>
        </FindPalette>
      </span>
      <span className="solon-act-lang">
        <LanguageSwitcher />
      </span>
      <span className="solon-act-lang-list">
        <LanguageSwitcher list />
      </span>
      <span className="solon-act-theme">
        <ThemeToggle labels={themeLabels} />
      </span>
      {authEnabled && (
        <span className="solon-act-auth">
          <AuthControl />
        </span>
      )}
      <span className="solon-act-hire">
        <Link href={HIRE_HREF} className="btn-frame min-h-11 w-full px-5">
          {t("hire")}
        </Link>
      </span>
    </>
  );

  const overPhoto = !scrolled && isHeaderOverPhoto(pathname);

  return (
    <div className={`solon-chrome ${scrolled ? "is-solid" : ""} ${overPhoto ? "dark" : ""}`}>
      <SiteMasthead
        appearance="application"
        menuStyle="panels"
        chrome={{ name: "Solon", tagline: footer("tagline"), footerNote: footer("tagline") }}
        brand={<Logo size="sm" />}
        navItems={[]}
        navGroups={groups}
        currentPath={sitePath(pathname)}
        Link={SiteLink}
        actions={actions}
        navLabel={t("main")}
        menuLabel={t("menu")}
      />
    </div>
  );
}
