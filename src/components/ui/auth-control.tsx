"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { sessionCorner } from "@/lib/auth/session-corner";
import { entryHref } from "@/lib/auth/entry-href";

/**
 * The header's session corner. Signed out: "Sign in", which opens Solon's
 * sign-in screen and remembers this page so the reader comes back to it.
 * Signed in: your name, linking to /account. Session state is fetched client-side so
 * the marketing pages stay static; until it arrives the link is kept in place but
 * hidden, so no page claims "Sign in" for a signed-in reader (session-corner.ts).
 *
 * `compact` is the full-width version the mobile menu uses.
 */
export default function AuthControl({ compact = false }: { compact?: boolean }) {
  const { data: session, isPending } = authClient.useSession();
  const corner = sessionCorner({ isPending, data: session });
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const locale = useLocale();

  const className = compact
    ? "btn-frame w-full"
    : "inline-flex min-h-11 min-w-11 items-center justify-center text-xs font-bold uppercase tracking-caps text-fg-primary transition-opacity hover:opacity-70";

  if (corner === "account" && session?.user) {
    return (
      <Link href="/account" className={className}>
        {session.user.name || t("account")}
      </Link>
    );
  }

  return (
    <a
      href={entryHref("sign-in", locale, pathname)}
      className={`${className} ${corner === "pending" ? "invisible" : ""}`}
      aria-hidden={corner === "pending" || undefined}
      tabIndex={corner === "pending" ? -1 : undefined}
    >
      {t("signIn")}
    </a>
  );
}
