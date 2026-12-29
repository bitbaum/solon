"use client";

import { getImageProps } from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SiteAction, SiteMasthead, type SiteNavLinkGroup } from "@bitbaum/sitekit/react";
import Logo from "./logo";
import AuthControl from "./auth-control";
import BackButton from "@/components/app/back-button";
import { useHomePlace } from "@/components/app/home-place";
import { SiteLink, sitePath } from "./site-link";
import { Link, usePathname } from "@/i18n/navigation";
import FindPalette from "@/components/site/find-palette";
import LanguageSwitcher from "@/components/site/language-switcher";
import ThemeToggle from "@/components/theme/theme-toggle";
import { PHOTOS } from "@/lib/content/photos";
import type { FindEntry } from "@/lib/site/find-index";
import type { StartPlace } from "@/lib/government/start";
import { APP_TABS, HIRE_HREF, NAV_GROUPS, isHeaderOverPhoto } from "@/lib/site-config";
import { brand } from "@/lib/brand/brand";

/** The width the featured photograph is drawn at (the panel's last column). */
const FEATURE_WIDTH = 576;

/**
 * The header: sitekit's masthead (`@bitbaum/sitekit` SiteMasthead, section
 * panels) with Solon's mark, its sections and its controls. How the header
 * behaves is the package's: one panel per section on a wide screen (the
 * section's name and blurb, its pages with one line each, a featured page with
 * its photograph), opening on click and closing on Escape, a click outside or
 * a navigation, or focus leaving it; the arrow keys move between sections.
 * At 1024px and below (or when the row does not fit) it is the full-screen
 * phone sheet. This file only says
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
  towns = [],
}: {
  authEnabled?: boolean;
  /** What the Find palette can open without a request (src/lib/site/find-index.ts). */
  findEntries?: readonly FindEntry[];
  /** The towns with a short address: one of them may be a phone's first tab. */
  towns?: readonly StartPlace[];
}) {
  const home = useHomePlace(towns);
  const [scrolled, setScrolled] = useState(false);
  // A panel or the phone sheet open: the masthead is solid, in the page's theme.
  const [menuOpen, setMenuOpen] = useState(false);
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

  useEffect(() => {
    // `toggle` does not bubble; a capturing listener sees every <details>.
    // A section folded open inside the closed sheet (foldGroups) is not a menu.
    const onToggle = () =>
      setMenuOpen(
        document.querySelector(".sk-masthead details[open]:not(.sk-nav-group--fold)") !== null,
      );
    document.addEventListener("toggle", onToggle, true);
    return () => document.removeEventListener("toggle", onToggle, true);
  }, []);

  const groups: SiteNavLinkGroup[] = NAV_GROUPS.map((group) => {
    const feature = group.feature;
    const photo = feature ? PHOTOS[feature.photo].image : null;
    return {
      label: site(`sections.${group.key}`),
      // A wide screen shows MENU's four panels; the other sections are in
      // the phone sheet only.
      wide: group.panel,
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

  // Find is sitekit's search slot (in the bar at every width) and Sign in is
  // pinned (never moved into the phone sheet). The bar's actions are the
  // language select, the theme and Hire, none of them on a phone (the
  // assistant is in the bottom right corner of every page). The phone sheet
  // has its own list (`sheetActions`, first): Hire, Sign in, every language
  // as a button, the theme.
  const search = (
    <FindPalette entries={findEntries}>
      <svg viewBox="0 0 24 24" className="h-5 w-5 lg:hidden" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" />
        <path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="sr-only lg:not-sr-only">{t("find")}</span>
    </FindPalette>
  );
  const actions = (
    <>
      <span className="max-sm:hidden">
        <LanguageSwitcher />
      </span>
      <span className="max-sm:hidden">
        <ThemeToggle labels={themeLabels} />
      </span>
      <span className="solon-bar-compact max-sm:hidden">
        <Link href={HIRE_HREF} className="btn-frame min-h-11 w-full px-5">
          {t("hire")}
        </Link>
      </span>
    </>
  );
  // The phone sheet, as Solon's own phone menu was: Hire filled, Sign in
  // outlined under it, both full width, 12px apart; the languages 40px below
  // (sitekit's sheet puts 8px between its rows, so the rest is added here).
  const sheetActions = (
    <>
      <span>
        <Link href={HIRE_HREF} className="btn-frame-accent w-full">
          {t("hire")}
        </Link>
      </span>
      {authEnabled && (
        <span className="mt-1">
          <AuthControl compact />
        </span>
      )}
      <span className="mt-8">
        <LanguageSwitcher list />
      </span>
      <span>
        <ThemeToggle labels={themeLabels} />
      </span>
    </>
  );

  const overPhoto = !scrolled && !menuOpen && isHeaderOverPhoto(pathname);

  return (
    <div className={`solon-chrome ${scrolled ? "is-solid" : ""} ${overPhoto ? "dark" : ""}`}>
      <SiteMasthead
        appearance="application"
        menuStyle="panels"
        chrome={{ name: brand.name, tagline: footer("tagline"), footerNote: footer("tagline") }}
        brand={<Logo size="sm" />}
        // On a phone the tab bar is the navigation (components/app/phone-bar.tsx): no menu button,
        // no Sign in, and the way back on every page that is not a tab's own.
        tabBar
        leading={
          <BackButton
            roots={[
              "/",
              ...Object.values(APP_TABS),
              ...towns.map((p) => p.href),
              home?.href ?? "/",
            ]}
          />
        }
        navItems={[]}
        navGroups={groups}
        currentPath={sitePath(pathname)}
        Link={SiteLink}
        actions={actions}
        sheetActions={sheetActions}
        sheetActionsPlacement="top"
        barActionsNarrow="measure"
        foldGroups
        chevrons="solid"
        sheetClose={false}
        // A fallback only: if the row is still short, Find leaves it before
        // the sections do.
        search={<SiteAction foldPriority={2}>{search}</SiteAction>}
        // Where the bar is short, Sign in and Hire wrap to two lines
        // (globals.css, .solon-bar-compact), so the whole bar fits.
        pinned={
          authEnabled ? (
            <span className="solon-bar-compact max-md:hidden">
              <AuthControl />
            </span>
          ) : undefined
        }
        collapseAt={1024}
        navLabel={t("main")}
        menuLabel={t("menu")}
        closeLabel={t("close")}
      />
    </div>
  );
}
