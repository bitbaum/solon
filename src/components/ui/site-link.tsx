import type { LinkLike } from "@bitbaum/sitekit/react";
import { Link } from "@/i18n/navigation";

/** sitekit's header and footer link through next-intl's Link, so every link keeps the reader's language. */
export const SiteLink: LinkLike = (props) => <Link {...props} />;

/** sitekit names an in-site page without the leading slash ("law/ask"); Solon's hrefs have one. */
export const sitePath = (href: string) => href.replace(/^\/+/, "");
