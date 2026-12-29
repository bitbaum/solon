"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import type { StartPlace } from "@/lib/government/start";
import { opened } from "./back-button";
import { useHomePlace } from "./home-place";
import { isInstalled } from "./install";

/** Solon opened from the home screen starts at the reader's own town, as an app does. */
export default function OpenAtHome({ towns }: { towns: readonly StartPlace[] }) {
  const router = useRouter();
  const href = useHomePlace(towns)?.href;
  useEffect(() => {
    if (href && opened() <= 1 && !window.location.hash && isInstalled()) router.replace(href);
  }, [href, router]);
  return null;
}
