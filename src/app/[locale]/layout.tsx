// The design SSOT for OrangeCat, Loki and Solon: tokens AND the self-hosted
// faces they name. It must load before globals.css so app rules can override it.
import "@fleet/design-tokens/tokens.css";
// The sign-in error screen (SignInError) is drawn by this sheet.
import "@bitbaum/accountkit/styles.css";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { BUILD_SHA } from "@/lib/build-info";
import { notFound } from "next/navigation";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import Navigation from "@/components/ui/navigation";
import PhoneBar from "@/components/app/phone-bar";
import { startPlaces } from "@/lib/government/start";
import { findIndex } from "@/lib/site/find-index";
import Footer from "@/components/ui/footer";
import Assistant from "@/components/assistant/assistant";
import TranslationNotice from "@/components/site/translation-notice";
import ThemeScript from "@/components/theme/theme-script";
import { authEnabled } from "@/lib/auth";
import { CLIENT_NAMESPACES, pickMessages } from "@/i18n/client-messages";
import { htmlLang, routing, toLocale } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site-config";
import { brand } from "@/lib/brand/brand";

/** The page reaches under a phone's rounded corners; what stands at an edge keeps clear of them itself. */
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Meta" });
  // What Solon is, said once: the home page's own words; search results and shared links repeat it.
  const start = await getTranslations({ locale: toLocale(locale), namespace: "Front" });
  const description = start("lead");
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description,
    other: { "solon-build": BUILD_SHA },
    // Added to an iPhone's home screen it opens without the browser around it.
    appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
    // Not brandMetadata(brand): its title and share card would change what
    // search and shared links show today; only the name is read from the brand.
    openGraph: { title: brand.name, description, url: SITE_URL, siteName: brand.name },
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, l === routing.defaultLocale ? "/" : `/${l}`]),
      ),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const towns = startPlaces(locale);

  // Light or dark follows the device unless the reader chose one in the
  // header (src/components/theme/). The head script sets the `dark` class,
  // `data-theme` and `color-scheme` before paint; the server's HTML has none
  // of them, hence suppressHydrationWarning — which covers this element's own
  // attributes only, not its children.
  return (
    <html lang={htmlLang(locale)} data-brand="solon" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-screen flex-col antialiased font-sans">
        <NextIntlClientProvider messages={pickMessages(await getMessages(), CLIENT_NAMESPACES)}>
          <Navigation authEnabled={authEnabled} findEntries={findIndex(locale)} towns={towns} />
          <TranslationNotice />
          {/* No container: sections own their width so a photograph can
              reach the edges of the screen. */}
          <div id="page-content" className="flex-1">
            {children}
          </div>
          <Footer />
          <PhoneBar towns={towns} />
          <Assistant />
        </NextIntlClientProvider>
        {/* Loki feedback widget. The project token is a literal on purpose:
            read from process.env it would be tree-shaken to an empty string at
            `next build` and the script would never ship. */}
        <Script
          src="https://loki.orangecat.ch/widget.js"
          data-fc-project="fcw_83beae68488781ec1127c7801b55676d"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
