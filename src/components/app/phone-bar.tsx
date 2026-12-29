"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { SiteIcon, SiteTabBar } from "@bitbaum/sitekit/react";
import { isTalking, openAssistant } from "@/components/assistant/open-assistant";
import { focusBox } from "@/components/government/ask-here";
import { SiteLink, sitePath } from "@/components/ui/site-link";
import { usePathname } from "@/i18n/navigation";
import { readFile, stateOf, today, useFileText } from "@/lib/government/my-file";
import type { StartPlace } from "@/lib/government/start";
import { APP_TABS } from "@/lib/site-config";
import { useHomePlace } from "./home-place";

/**
 * The bar at the thumb, on a phone: the reader's own town, what they wait for, asking, changing a
 * rule, and everything else. sitekit draws it, hides it while somebody types and from 48rem up.
 * Asking is a button in its middle: it goes to the page's own question box where there is one, and
 * opens the assistant over any other page, so nothing floats over what is being read.
 */
export default function PhoneBar({ towns }: { towns: readonly StartPlace[] }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const home = useHomePlace(towns);
  const text = useFileText();
  const late = useMemo(
    () => readFile(text).cases.filter((c) => stateOf(c, today()) === "late").length,
    [text],
  );
  const inFile = pathname === APP_TABS.file;
  return (
    <div className="solon-chrome solon-phone-bar">
      <SiteTabBar
        currentStyle="ink"
        label={t("main")}
        Link={SiteLink}
        currentPath={sitePath(pathname)}
        // The feedback button is on the page behind "More", not over this one.
        data={{ "data-fc-place": "host", "data-fc-avoid": "" }}
        items={[
          {
            path: sitePath(home?.href ?? "/"),
            label: home?.name ?? t("tabs.home"),
            icon: <SiteIcon name="home" />,
            covers: inFile ? [] : ["government"],
          },
          {
            path: sitePath(APP_TABS.file),
            label: t("tabs.file"),
            icon: <SiteIcon name="list" />,
            ...(late > 0 && { badge: late, badgeLabel: t("late", { count: late }) }),
          },
          {
            onSelect: () => {
              if (isTalking() || !focusBox()) openAssistant();
            },
            label: t("tabs.ask"),
            icon: <SiteIcon name="chat" />,
            raised: true,
          },
          {
            path: sitePath(APP_TABS.change),
            label: t("tabs.change"),
            icon: <SiteIcon name="write" />,
          },
          {
            path: sitePath(APP_TABS.more),
            label: t("tabs.more"),
            icon: <SiteIcon name="menu" />,
          },
        ]}
      />
    </div>
  );
}
