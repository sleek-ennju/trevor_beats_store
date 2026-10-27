import type { MetadataRoute } from "next";

const SITE_URL = "https://www.trevorbeats.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/en/admin/", "/fr/admin/", "/en/dashboard/", "/fr/dashboard/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
