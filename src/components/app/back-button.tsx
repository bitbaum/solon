"use client";

import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { above, walked } from "@/lib/app/trail";

let trail: string[] = [];
/** How many of Solon's pages were opened since it was started. */
export const opened = (): number => trail.length;

/** The way back on a phone, where an installed app has no browser button. Not on a tab's own page. */
export default function BackButton({ roots }: { roots: readonly string[] }) {
  const t = useTranslations("Nav");
  const router = useRouter();
  const pathname = usePathname();
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    trail = walked(trail, pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the trail is known only in the browser
    setCanGoBack(trail.length > 1);
  }, [pathname]);
  if (roots.includes(pathname)) return null;
  return (
    <button
      type="button"
      className="-ml-3 inline-flex size-11 items-center justify-center text-fg-primary md:hidden"
      aria-label={t("back")}
      onClick={() => (canGoBack ? router.back() : router.push(above(pathname)))}
      data-back
    >
      <ChevronLeft className="size-6" aria-hidden="true" />
    </button>
  );
}
