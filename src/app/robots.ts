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
        // The explorer's columns, sort and marked commune make over 200,000 addresses of one page.
        disallow: [
          "/dashboard",
          "/api/auth",
          "/api/chat",
          "/places/explore?",
          "/*/places/explore?",
        ],
      },
    ],
    sitemap: sitemaps.map(({ id }) => `${SITE}/sitemap/${id}.xml`),
    host: SITE,
  };
}
