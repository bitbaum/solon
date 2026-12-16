import type { MetadataRoute } from "next";
import { generateSitemaps } from "./sitemap";
import { SITE } from "@/lib/law/site";

export const dynamic = "force-dynamic";

/** The law is public and meant to be found, by people and by models; accounts and the chat's writes are not. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const sitemaps = await generateSitemaps();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The explorer's columns, sort and marked commune make over 200,000 addresses of one page;
        // sign-in and sign-up with any ?from= are one page each; ?at= is the plain law page opened
        // at a provision (2026-12-03: 6,500 of 22,000 requests in under three hours); the image
        // optimizer is not a page.
        disallow: [
          "/dashboard",
          "/api/auth",
          "/api/chat",
          "/sign-in",
          "/sign-up",
          "/*/sign-in",
          "/*/sign-up",
          "/places/explore?",
          "/*/places/explore?",
          "/propose/law?",
          "/*/propose/law?",
          "/_next/image",
          "/*?at=",
          "/*&at=",
        ],
        // Honoured by Bing, Yandex and others; Google ignores it, the server's own limits do not.
        crawlDelay: 10,
      },
    ],
    sitemap: sitemaps.map(({ id }) => `${SITE}/sitemap/${id}.xml`),
    host: SITE,
  };
}
