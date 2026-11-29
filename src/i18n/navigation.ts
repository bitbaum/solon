import { createElement, type ComponentProps } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const navigation = createNavigation(routing);

/**
 * Language-aware navigation. Use these instead of next/link and
 * next/navigation for any link inside the site, so a reader on /de stays
 * on /de. (The design gate flags a bare next/link import.)
 */
export const { redirect, usePathname, useRouter, getPathname } = navigation;

type LinkProps = ComponentProps<typeof navigation.Link>;

/**
 * The site's link. It does not preload its target unless a link asks to
 * (`prefetch`).
 *
 * Next preloads every link that scrolls into view, and every page here is
 * rendered on request. Measured in a browser on a production build
 * (2026-11-29): one visit to the home page, /law or a place made 91 to 101
 * requests to the server; the commune explorer with every commune made 778
 * within seconds. The box draws about three pages a second, so a few readers,
 * or one person scrolling through the explorer, kept the one process too busy
 * to answer anyone: the site stopped answering on 2026-11-28 and again on
 * 2026-11-29. A reader now costs the server one page per page read.
 */
export function Link(props: LinkProps) {
  return createElement(navigation.Link, { prefetch: false, ...props });
}
